import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Makes it available in all modules without import
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
