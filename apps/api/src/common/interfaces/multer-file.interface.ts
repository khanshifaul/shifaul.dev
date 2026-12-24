/**
 * Shape of a file uploaded by the Multer-based Nest interceptors.
 * Used instead of Express.Multer.File so the API has no Express dependency.
 */
export interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination?: string;
  filename?: string;
  path?: string;
  buffer: Buffer;
}
