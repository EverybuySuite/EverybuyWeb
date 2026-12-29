import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../app/auth/AuthProvider';
import { AcceptInvitePage } from './AcceptInvitePage';
import SignUpPage from './SignUpPage';

function render(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AcceptInvitePage />
      </AuthProvider>
    </MemoryRouter>,
  );
}
test('missing, blank and legacy invitation tokens cannot authorize acceptance', () => {
  for (const path of ['/invite/accept', '/invite/accept?id=%20', '/invite/accept?token=old'])
    expect(render(path)).toContain('Invitation unavailable');
});
test('an invitation ID starts a membership preview without collecting a password', () => {
  const html = render('/organization/accept-invitation?id=123');
  expect(html).toContain('Checking your invitation');
  expect(html).not.toContain('password');
});
test('registration shows the backend password limits and a sign-in link', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <SignUpPage />
    </MemoryRouter>,
  );
  expect(html).toContain('12–128');
  expect(html).toContain('href="/signin"');
});
