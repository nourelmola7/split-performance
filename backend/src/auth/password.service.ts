import { Injectable } from "@nestjs/common";
import * as bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

@Injectable()
export class PasswordService {
  hash(password: string) {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  compare(plainTextPassword: string, hashedPassword: string) {
    return bcrypt.compare(plainTextPassword, hashedPassword);
  }
}
