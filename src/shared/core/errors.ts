/** Çağıranın düzeltebileceği girdi hatası. `field`, hatalı alanın adıdır. */
export class InvalidInputError extends RangeError {
  readonly field: string;
  constructor(field: string, message: string) {
    super(message);
    this.name = 'InvalidInputError';
    this.field = field;
  }
}
