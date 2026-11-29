/** Erro de negócio com código HTTP, tratado pelos controllers. */
export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
  }
}
