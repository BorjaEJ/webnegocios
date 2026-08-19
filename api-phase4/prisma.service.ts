import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { prisma } from '@platform/database';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  readonly client = prisma;
  async onModuleInit(): Promise<void> { await this.client.$connect(); }
  async onModuleDestroy(): Promise<void> { await this.client.$disconnect(); }
  async checkConnection(): Promise<void> { await this.client.$queryRawUnsafe('SELECT 1'); }
}
