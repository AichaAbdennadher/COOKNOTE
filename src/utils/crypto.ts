import QuickCrypto from 'react-native-quick-crypto';

export function generateSalt(): string {
  return QuickCrypto.randomBytes(16).toString('hex');
}

export function hashPassword(password: string, salt: string): string {
  return QuickCrypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString(
    'hex',
  );
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string,
): boolean {
  const computed = hashPassword(password, salt);
  return computed === expectedHash;
}
