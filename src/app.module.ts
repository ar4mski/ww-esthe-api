import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardsModule } from './cards/cards.module';
import { ClientsModule } from './clients/clients.module';
import { TreatmentsModule } from './treatments/treatments.module';
import { FormsModule } from './forms/forms.module';
import { InvitesModule } from './invites/invites.module';
import { QuestionnairesModule } from './questionnaires/questionnaires.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.getOrThrow<string>('DATABASE_HOST'),
        port: Number(config.getOrThrow<string>('DATABASE_PORT')),
        database: config.getOrThrow<string>('DATABASE_NAME'),
        username: config.getOrThrow<string>('DATABASE_USER'),
        password: config.getOrThrow<string>('DATABASE_PASSWORD'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
    TreatmentsModule,
    ClientsModule,
    InvitesModule,
    QuestionnairesModule,
    CardsModule,
    FormsModule,
    AuthModule,
  ],
})
export class AppModule {}
