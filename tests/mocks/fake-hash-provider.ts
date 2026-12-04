import { IHashProvider } from '../../src/domain/providers/IHashProvider';
export class FakeHashProvider implements IHashProvider {
  async generateHash(payload: string) {
    return `hashed_${payload}`;
  }
  async compareHash(payload: string, hashed: string) {
    return `hashed_${payload}` === hashed;
  }
}
