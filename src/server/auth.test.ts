import assert from 'node:assert/strict';
import test from 'node:test';
import {
  hashPasscode,
  signAdminToken,
  verifyAdminToken,
  verifyPasscodeHash,
  verifyPlaintextEnvPasscode,
} from './auth';

test('hashPasscode and verifyPasscodeHash verify matching passcodes and reject mismatches', () => {
  const hash = hashPasscode('urban-spoon-host-2026');
  assert.equal(verifyPasscodeHash('urban-spoon-host-2026', hash), true);
  assert.equal(verifyPasscodeHash('wrong-passcode', hash), false);
  assert.equal(verifyPasscodeHash('urban-spoon-host-2026', 'malformed'), false);
});

test('verifyPlaintextEnvPasscode compares strings safely', () => {
  assert.equal(verifyPlaintextEnvPasscode('secret123', 'secret123'), true);
  assert.equal(verifyPlaintextEnvPasscode('secret124', 'secret123'), false);
  assert.equal(verifyPlaintextEnvPasscode('short', 'secret123'), false);
});

test('signAdminToken and verifyAdminToken accept valid tokens and reject tampered tokens', () => {
  const token = signAdminToken();
  assert.equal(verifyAdminToken(token), true);
  assert.equal(verifyAdminToken(`${token}tampered`), false);
  assert.equal(verifyAdminToken('invalid-token'), false);
});
