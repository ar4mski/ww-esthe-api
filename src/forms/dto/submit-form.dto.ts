import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { type FormAnswers } from '../../cards/types';

class ConsentDecisionDto {
  @IsInt() id: number;
  @IsBoolean() accepted: boolean;
}

class QuestionnaireAnswersDto {
  @IsInt() id: number;
  @IsObject() answers: FormAnswers;
}

export class SubmitFormDto {
  // Same format as the `date` column returns ('YYYY-MM-DD'), so the service can compare strings.
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'birthDate must be in YYYY-MM-DD format',
  })
  @IsISO8601({ strict: true })
  @IsOptional()
  birthDate: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ConsentDecisionDto)
  consents: ConsentDecisionDto[];

  @IsObject()
  @ValidateNested()
  @Type(() => QuestionnaireAnswersDto)
  questionnaire: QuestionnaireAnswersDto;

  @IsString()
  @IsNotEmpty()
  signature: string;
}
