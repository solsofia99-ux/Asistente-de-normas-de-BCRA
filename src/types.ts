export interface Communication {
  id: string;
  numero: string;      // e.g. "A-7940"
  fecha: string;       // e.g. "2024-02-14" (YYYY-MM-DD)
  titulo: string;      // e.g. "Exterior y cambios. Adecuaciones."
  descripcion: string; // Detail or brief summary
  link: string;        // PDF Link or page
  fechaModificacion: string; // Last modified date (YYYY-MM-DD HH:mm:ss)
  origen: 'BCRA_SCRAPED' | 'SYSTEM_SEED';
}

export interface ScraperLog {
  id: string;
  timestamp: string;     // YYYY-MM-DD HH:mm:ss
  status: 'SUCCESS' | 'ERROR';
  foundCount: number;
  newCount: number;
  modifiedCount: number;
  emailsSent: number;
  message: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string;
  useMock: boolean; // True to simulate email dispatch if real SMTP is not set up
}

export interface DbSchema {
  emails: string[];
  communications: Communication[];
  logs: ScraperLog[];
  smtpConfig: SmtpConfig;
}
