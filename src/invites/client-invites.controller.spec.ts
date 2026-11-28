import { Test, TestingModule } from '@nestjs/testing';
import { ClientInvitesController } from './client-invites.controller';
import { InvitesService } from './invites.service';

describe('ClientInvitesController', () => {
  let controller: ClientInvitesController;
  const invitesService = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClientInvitesController],
      providers: [{ provide: InvitesService, useValue: invitesService }],
    }).compile();

    controller = module.get<ClientInvitesController>(ClientInvitesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
