import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../infrastructure/prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() health() { return { status: 'ok' }; }
  @Get('live') live() { return { status: 'ok' }; }
  @Get('ready')
  async ready() {
    try { await this.prisma.checkConnection(); return { status: 'ok', database: 'up' }; }
    catch { throw new ServiceUnavailableException({ status: 'error', database: 'down' }); }
  }
}
