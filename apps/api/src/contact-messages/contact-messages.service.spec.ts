import { ContactMessagesService } from './contact-messages.service';
import type { DatabaseService } from '../database/database.service';
import type { LoggerService } from '../utils/logger/logger.service';
import type { TelegramService } from '../notifier/telegram.service';

function makeService(options: {
  telegram: jest.Mock;
  dbCreate: jest.Mock;
}) {
  const logger = { info: jest.fn(), error: jest.fn() };
  const service = new ContactMessagesService(
    {
      contactMessage: { create: options.dbCreate },
    } as unknown as DatabaseService,
    logger as unknown as LoggerService,
    { sendContactForm: options.telegram } as unknown as TelegramService,
  );
  return { service, logger };
}

const message = {
  name: 'Visitor',
  email: 'visitor@example.com',
  subject: 'Hello',
  message: 'I would like to get in touch.',
};

describe('ContactMessagesService.createContactMessage', () => {
  it('sends the Telegram notification even when database persistence fails', async () => {
    const telegram = jest.fn().mockResolvedValue(true);
    const dbCreate = jest
      .fn()
      .mockRejectedValue(new Error('database quota exceeded'));
    const { service, logger } = makeService({ telegram, dbCreate });

    const result = await service.createContactMessage(message);

    expect(telegram).toHaveBeenCalledWith(message);
    expect(result).toMatchObject({
      id: null,
      ...message,
    });
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('database quota exceeded'),
    );
  });
});
