import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { CategoriesService } from './categories.service';

@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private categories: CategoriesService) {}

  @Post()
  create(@Req() req: any, @Body('name') name: string) {
    return this.categories.create(req.user.userId, name);
  }

  @Get()
  list(@Req() req: any) {
    return this.categories.list(req.user.userId);
  }
}
