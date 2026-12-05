import { IsISO8601, Matches } from 'class-validator';

export class VerifyBirthDateDto {
  // Same format as the `date` column returns ('YYYY-MM-DD'), so the service can compare strings.
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'birthDate must be in YYYY-MM-DD format',
  })
  @IsISO8601({ strict: true })
  birthDate: string;
}
