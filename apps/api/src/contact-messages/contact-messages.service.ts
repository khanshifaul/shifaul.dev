import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { LoggerService } from '../utils/logger/logger.service';
import { TelegramService } from '../notifier/telegram.service';
import { CreateContactMessageDto } from './dto/create-contact-message.dto';
import { ContactMessageQueryDto } from './dto/contact-message-query.dto';

@Injectable()
export class ContactMessagesService {
  constructor(
    private readonly prisma: DatabaseService,
    private readonly logger: LoggerService,
    private readonly telegram: TelegramService,
  ) {}

  async createContactMessage(dto: CreateContactMessageDto) {
    const now = new Date();
    const [telegramResult, dbResult] = await Promise.allSettled([
      this.telegram.sendContactForm({
        name: dto.name,
        email: dto.email,
        subject: dto.subject,
        message: dto.message,
      }),
      this.prisma.contactMessage.create({
        data: {
          name: dto.name,
          email: dto.email,
          subject: dto.subject,
          message: dto.message,
        },
      }),
    ]);

    const telegramDelivered =
      telegramResult.status === 'fulfilled' && telegramResult.value;

    if (telegramResult.status === 'fulfilled') {
      this.logger.info(
        `Contact form telegram notification ${telegramResult.value ? 'sent' : 'skipped/failed'}`,
      );
    } else {
      this.logger.error(
        `Contact form telegram notification crashed: ${telegramResult.reason instanceof Error ? telegramResult.reason.message : String(telegramResult.reason)}`,
      );
    }

    if (dbResult.status === 'fulfilled') {
      const contactMessage = dbResult.value;
      this.logger.info(
        `Contact message created: ${contactMessage.id} from ${contactMessage.email}`,
      );
      return {
        id: contactMessage.id,
        name: contactMessage.name,
        email: contactMessage.email,
        subject: contactMessage.subject,
        message: contactMessage.message,
        createdAt: contactMessage.createdAt,
        updatedAt: contactMessage.updatedAt,
      };
    }

    this.logger.error(
      `Failed to persist contact message from ${dto.email}: ${dbResult.reason instanceof Error ? dbResult.reason.message : String(dbResult.reason)}`,
    );

    // The visitor-facing action is the notification; a database outage must not
    // block it. Return an ephemeral representation when persistence failed.
    if (telegramDelivered) {
      return {
        id: null,
        name: dto.name,
        email: dto.email,
        subject: dto.subject,
        message: dto.message,
        createdAt: now,
        updatedAt: now,
      };
    }

    throw new BadRequestException('Failed to create contact message');
  }

  async getContactMessages(query: ContactMessageQueryDto) {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        email,
      } = query;

      const where: any = {};

      if (email) {
        where.email = email;
      }

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { subject: { contains: search, mode: 'insensitive' } },
          { message: { contains: search, mode: 'insensitive' } },
        ];
      }

      const orderBy: any = {};
      orderBy[sortBy] = sortOrder;

      const offset = (page - 1) * limit;

      const [messages, total] = await Promise.all([
        this.prisma.contactMessage.findMany({
          where,
          orderBy,
          skip: offset,
          take: limit,
        }),
        this.prisma.contactMessage.count({ where }),
      ]);

      return {
        messages,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      this.logger.error('Failed to get contact messages', error.message);
      throw new BadRequestException('Failed to retrieve contact messages');
    }
  }

  async getContactMessageById(id: string) {
    try {
      const message = await this.prisma.contactMessage.findUnique({
        where: { id },
      });

      if (!message) {
        throw new BadRequestException('Contact message not found');
      }

      return message;
    } catch (error) {
      this.logger.error(
        `Failed to get contact message ${id}`,
        error.message,
      );
      throw error;
    }
  }

  async deleteContactMessage(id: string) {
    try {
      const message = await this.prisma.contactMessage.findUnique({
        where: { id },
      });

      if (!message) {
        throw new BadRequestException('Contact message not found');
      }

      await this.prisma.contactMessage.delete({
        where: { id },
      });

      this.logger.info(`Contact message deleted: ${id}`);

      return {
        id,
        deletedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(
        `Failed to delete contact message ${id}`,
        error.message,
      );
      throw error;
    }
  }

  async getContactMessageStats() {
    try {
      const totalMessages = await this.prisma.contactMessage.count();

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const thisWeek = new Date(today);
      thisWeek.setDate(today.getDate() - 7);
      const thisMonth = new Date(today);
      thisMonth.setDate(1);

      const [messagesToday, messagesThisWeek, messagesThisMonth] = await Promise.all([
        this.prisma.contactMessage.count({
          where: { createdAt: { gte: today } },
        }),
        this.prisma.contactMessage.count({
          where: { createdAt: { gte: thisWeek } },
        }),
        this.prisma.contactMessage.count({
          where: { createdAt: { gte: thisMonth } },
        }),
      ]);

      return {
        total: totalMessages,
        today: messagesToday,
        thisWeek: messagesThisWeek,
        thisMonth: messagesThisMonth,
      };
    } catch (error) {
      this.logger.error('Failed to get contact message stats', error.message);
      throw new BadRequestException('Failed to retrieve contact message statistics');
    }
  }
}