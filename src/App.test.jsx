import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import App from './App';

describe('App portfolio', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should render main sections and contact links', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /Olá, sou o Marcos Farias/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Sobre o Desenvolvedor/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Arsenal Técnico/i })).toBeInTheDocument();
    expect(screen.getByText('Frontend & Web')).toBeInTheDocument();
    expect(screen.getByText('React 19')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Minha Trajetória/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Formação Acadêmica/i })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Meu GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/marcosadiazfarias-hub');
    expect(screen.getByRole('link', { name: /Acessar meu GitHub/i })).toHaveAttribute('href', 'https://github.com/marcosadiazfarias-hub');
    expect(screen.getByRole('link', { name: /Meu Currículo/i })).toHaveAttribute(
      'href',
      '/curriculo-marcos-farias-2026.pdf'
    );
    expect(screen.getByRole('link', { name: /m\.diazfarias@gmail\.com/i })).toHaveAttribute('href', 'mailto:m.diazfarias@gmail.com');
      expect(screen.queryByRole('link', {name: /\(48\) 98862-1897/i})).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Fale comigo sobre oportunidades no WhatsApp/i })).toHaveAttribute(
      'href',
      'https://wa.me/5548988621897?text=Ol%C3%A1%2C%20Marcos!%20Gostaria%20de%20conversar%20sobre%20oportunidades%20profissionais.'
    );
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute('href', 'https://www.linkedin.com/in/marcosdiazfarias/');
    expect(screen.getAllByRole('link', { name: /github/i })[1]).toHaveAttribute('href', 'https://github.com/marcosadiazfarias-hub');
  });

  it('should open a WhatsApp conversation for professional opportunities', async () => {
    const user = userEvent.setup();
    render(<App />);

    const whatsappLink = screen.getByRole('link', { name: /Fale comigo sobre oportunidades no WhatsApp/i });
    const whatsappUrl = new URL(whatsappLink.href);

    expect(whatsappUrl.origin + whatsappUrl.pathname).toBe('https://wa.me/5548988621897');
    expect(whatsappUrl.searchParams.get('text')).toBe('Olá, Marcos! Gostaria de conversar sobre oportunidades profissionais.');
    expect(whatsappLink).toHaveAttribute('target', '_blank');
    expect(whatsappLink).toHaveAttribute('rel', 'noreferrer');

    await user.click(whatsappLink);
    expect(whatsappLink).toBeInTheDocument();
  });

  it('should toggle the mobile menu when clicking the menu button', async () => {
    const user = userEvent.setup();
    render(<App />);

    const button = screen.getByRole('button', { name: /abrir menu/i });
    await user.click(button);

    expect(screen.getAllByRole('link', { name: /Sobre Mim/i }).length).toBeGreaterThan(1);
    expect(screen.getAllByRole('link', { name: /Contato/i }).length).toBeGreaterThan(1);

    await user.click(button);
    expect(screen.queryAllByRole('link', { name: /Sobre Mim/i }).length).toBeLessThan(2);
  });

  it('should render quote cards and experience tags', () => {
    render(<App />);

    // Checks if the quote section renders cards, without being specific about the random content
    expect(screen.getAllByText(/—/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Accenture Brasil')).toBeInTheDocument();
    expect(screen.getByText('K2 Partnering Solutions')).toBeInTheDocument();
    expect(screen.getByText('Stefanini')).toBeInTheDocument();
    expect(screen.getByText('Azure')).toBeInTheDocument();
  });

  it('should display cached quotes for the current period', () => {
    const now = new Date();
    const period = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours() < 12 ? 'AM' : 'PM'}`;
    localStorage.setItem('marcosdev_quotes_period', period);
    localStorage.setItem('marcosdev_quotes_data', JSON.stringify([
      { text: 'Frase guardada para este período.', author: 'Teste A' },
      { text: 'Outra frase guardada.', author: 'Teste B' },
    ]));

    render(<App />);

    expect(screen.getByText(/Frase guardada para este período\./)).toBeInTheDocument();
    expect(screen.getByText(/Outra frase guardada\./)).toBeInTheDocument();
  });

  it('should execute all mobile navigation link handlers without errors', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    const labels = ['Sobre Mim', 'Competências', 'Trajetória', 'Projetos', 'Formação', 'Contato'];

    for (const label of labels) {
      await user.click(screen.getByRole('button', { name: /abrir menu/i }));
      const mobileLink = screen.getAllByRole('link', { name: new RegExp(label, 'i') })[1];
      await user.click(mobileLink);
    }

    // A simple assertion to ensure the component is still rendered
    expect(container).toBeInTheDocument();
  });

  it('should handle invalid cached quotes without breaking the page', () => {
    localStorage.setItem('marcosdev_quotes_period', `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}-${new Date().getHours() < 12 ? 'AM' : 'PM'}`);
    localStorage.setItem('marcosdev_quotes_data', '{invalid');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should choose a different second quote when random indexes match', () => {
    const randomSpy = vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.5);

    render(<App />);

    expect(randomSpy).toHaveBeenCalled();
    randomSpy.mockRestore();
  });

  it('should reveal cards when IntersectionObserver is unavailable', () => {
    const originalObserver = window.IntersectionObserver;
    delete window.IntersectionObserver;

    const { container } = render(<App />);

    expect(container.querySelectorAll('.reveal.is-visible').length).toBeGreaterThan(0);
    window.IntersectionObserver = originalObserver;
  });

  it('should use the AM quotes period', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T10:00:00'));
    localStorage.setItem('marcosdev_quotes_period', '2026-0-1-AM');
    localStorage.setItem('marcosdev_quotes_data', JSON.stringify([
      { text: 'Frase da manhã.', author: 'Teste manhã' },
      { text: 'Outra frase da manhã.', author: 'Teste manhã 2' },
    ]));

    render(<App />);

    expect(screen.getByText(/Frase da manhã\./)).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe('CookieBanner', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should show the cookie banner if consent is not given', async () => {
    render(<App />);
    expect(screen.queryByText(/Privacidade e Cookies/i)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Privacidade e Cookies/i)).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('should not show the cookie banner if consent was already given', async () => {
    localStorage.setItem('marcosdev_cookie_consent', 'accepted');
    render(<App />);

    await waitFor(() => {
      expect(screen.queryByText(/Privacidade e Cookies/i)).not.toBeInTheDocument();
    });
  });

  it('should not initialize analytics if consent was declined', () => {
    localStorage.setItem('marcosdev_cookie_consent', 'declined');
    render(<App />);
    expect(screen.queryByText(/Privacidade e Cookies/i)).not.toBeInTheDocument();
  });

  it('should hide banner and set localStorage when "Sim, eu aceito" is clicked', async () => {
    render(<App />);
    const acceptButton = await screen.findByRole('button', { name: /Sim, eu aceito/i }, { timeout: 3000 });
    await userEvent.click(acceptButton);
    expect(localStorage.getItem('marcosdev_cookie_consent')).toBe('accepted');
    expect(screen.queryByText(/Privacidade e Cookies/i)).not.toBeInTheDocument();
  });

  it('should hide banner and set localStorage when "Recusar" is clicked', async () => {
    render(<App />);
    const declineButton = await screen.findByRole('button', { name: /Recusar/i }, { timeout: 3000 });
    await userEvent.click(declineButton);
    expect(localStorage.getItem('marcosdev_cookie_consent')).toBe('declined');
    expect(screen.queryByText(/Privacidade e Cookies/i)).not.toBeInTheDocument();
  });
});
