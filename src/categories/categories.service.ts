import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CategoriesService {
    constructor(private prisma: PrismaService) {}

  async create(userId: number, name: string) {
    try {
      return await this.prisma.category.create({ data: { name, userId } });
    } catch (e: any) {
      if (e.code === 'P2002') throw new ConflictException('Category already exists');
      throw e;
    }
  }

  async list(userId: number) {
    return this.prisma.category.findMany({ where: { userId } });
  }
}
