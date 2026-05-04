import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../common/prisma/prisma.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { GetPostsQueryDto } from "./dto/get-posts-query.dto";
import { UpdatePostDto } from "./dto/update-post.dto";

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetPostsQueryDto) {
    const posts = await this.prisma.post.findMany({
      where: {
        type: query.type
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }]
    });

    return posts.map((post) => this.serializePost(post));
  }

  async create(payload: CreatePostDto) {
    const post = await this.prisma.post.create({
      data: {
        imageUrl: payload.imageUrl,
        caption: payload.caption,
        type: payload.type,
        position: payload.position,
        competition: payload.competition,
        date: payload.date ? new Date(payload.date) : null
      }
    });

    return this.serializePost(post);
  }

  async update(id: string, payload: UpdatePostDto) {
    await this.requirePost(id);

    const post = await this.prisma.post.update({
      where: {
        id
      },
      data: {
        imageUrl: payload.imageUrl,
        caption: payload.caption,
        type: payload.type,
        position: payload.position,
        competition: payload.competition,
        date: payload.date ? new Date(payload.date) : undefined
      }
    });

    return this.serializePost(post);
  }

  async remove(id: string) {
    await this.requirePost(id);

    await this.prisma.post.delete({
      where: {
        id
      }
    });

    return {
      id
    };
  }

  private async requirePost(id: string) {
    const post = await this.prisma.post.findUnique({
      where: {
        id
      },
      select: {
        id: true
      }
    });

    if (!post) {
      throw new NotFoundException("Post not found");
    }
  }

  private serializePost(post: {
    id: string;
    imageUrl: string;
    caption: string;
    type: string;
    position: string | null;
    competition: string | null;
    date: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: post.id,
      imageUrl: post.imageUrl,
      caption: post.caption,
      type: post.type,
      position: post.position,
      competition: post.competition,
      date: post.date?.toISOString() ?? null,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString()
    };
  }
}
