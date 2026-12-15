export class LoginPage {
  constructor(page) {
    this.heading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
    this.submit = page.getByTestId('login-submit-button');
    this.emailError = page.getByTestId('email-error');
    this.passwordError = page.getByTestId('password-error');
  }

  async submitEmptyForm() {
    await this.submit.click();
  }
}
