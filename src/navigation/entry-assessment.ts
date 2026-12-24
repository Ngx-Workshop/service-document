import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { localMode } from '../local-development/document-auth.guard';

interface EntryOption {
  _id: string;
  subject: string;
  forNewSubject: boolean;
}

// Only the assessment owner knows which tests are designated for entry.
export async function entrySubject(
  id: string,
  session: Record<string, string>,
  sectionId?: string
) {
  const base =
    process.env.DOCKER_NET_NAME_ASSESSMENT ||
    (localMode()
      ? 'http://127.0.0.1:3005'
      : 'http://service-nestjs-assessment-test:3005');
  const headers: Record<string, string> = {};
  if (session.cookie) headers.cookie = session.cookie;
  if (session.authorization) headers.authorization = session.authorization;
  let options: EntryOption[];
  try {
    const response = await fetch(
      base.replace(/\/$/, '') + '/assessment-test/entry-options',
      { headers, signal: AbortSignal.timeout(6000), redirect: 'error' }
    );
    if (!response.ok) throw new Error();
    options = (await response.json()) as EntryOption[];
    if (!Array.isArray(options)) throw new Error();
  } catch {
    throw new ServiceUnavailableException(
      'Could not verify entry assessments. Retry before saving.'
    );
  }
  const test = options.find((option) => option._id === id.toLowerCase());
  if (
    !test ||
    (sectionId === undefined
      ? !test.forNewSubject || !/^[a-f0-9]{24}$/.test(test.subject)
      : test.subject !== sectionId)
  ) {
    throw new BadRequestException(
      'Choose an available entry assessment for this subject.'
    );
  }
  return test.subject;
}
