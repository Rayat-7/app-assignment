import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../common/types';
import { FileStorageService } from '../storage/file-storage.service';

@Injectable()
export class UsersService {
  constructor(private readonly storage: FileStorageService) {}

  findAll(): User[] {
    return this.storage.getStore().users;
  }

  findOne(id: string): User {
    const user = this.storage.getStore().users.find((u) => u.id === id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(data: { name: string; email: string }): Promise<User> {
    const user: User = {
      id: this.storage.createId(),
      name: data.name,
      email: data.email,
    };
    await this.storage.update((store) => {
      store.users.push(user);
    });
    return user;
  }
}
