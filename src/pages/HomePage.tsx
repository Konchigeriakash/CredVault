import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, FileText, Loader2, SearchCheck } from 'lucide-react';
import { CitizenLayout } from '../components/CitizenLayout';
import { StatusBadge } from '../components/StatusBadge';
import { credVaultService } from '../services/credVaultService';
import type { VerifyCertificateResult } from '../types';

export function HomePage() {
  const [featuredCert, setFeaturedCert] = useState<VerifyCertificateResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    credVaultService
      .verifyCertificate('CERT-2026-001')
      .then((cert) => {
        if (active) setFeaturedCert(cert);
      })
      .catch(() => {
        if (active) setFeaturedCert(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CitizenLayout>
      <div className="flex-1 flex items-center py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
          <section className="lg:col-span-7 flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <h1 className="font-headline text-[36px] leading-[42px] sm:text-[48px] sm:leading-[56px] tracking-[-0.75px] font-bold text-on-surface text-balance">
                CredVault
              </h1>
              <p className="font-headline text-[21px] leading-[29px] sm:text-[24px] sm:leading-[32px] tracking-[-0.25px] font-semibold text-primary text-balance">
                Certificate Issuing &amp; Verification Platform
              </p>
              <p className="font-body text-[17px] leading-[27px] sm:text-[18px] sm:leading-[28px] text-on-surface-variant max-w-[54ch] text-pretty">
                Submit digital certificate requests, follow your application status
                with an Application ID, and verify issued credentials in seconds.
              </p>
            </div>

            <div className="flex flex-wrap xl:flex-nowrap items-center gap-3 pt-2">
              <Link
                to="/request"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-on-primary transition-colors duration-120 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="font-label text-[14px] sm:text-[15px] leading-[20px] font-semibold">
                  Request Certificate
                </span>
              </Link>

              <Link
                to="/track"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-3 text-on-surface transition-colors duration-120 hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <SearchCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="font-label text-[14px] sm:text-[15px] leading-[20px] font-semibold">
                  Track Application
                </span>
              </Link>

              <Link
                to="/verify"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-secondary px-5 py-3 text-on-secondary transition-colors duration-120 hover:bg-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <BadgeCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="font-label text-[14px] sm:text-[15px] leading-[20px] font-semibold">
                  Verify Certificate
                </span>
              </Link>
            </div>
          </section>

          <aside className="lg:col-span-5">
            <article className="rounded-[12px] border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-[0_4px_20px_-2px_rgba(29,27,26,0.06)] flex flex-col gap-6">
              {loading ? (
                <div className="flex items-center gap-2.5 py-10 justify-center text-on-surface-variant">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span className="font-body text-[14px]">Loading live registry...</span>
                </div>
              ) : featuredCert ? (
                <>
                  <header className="flex items-start justify-between gap-4 border-b border-outline-variant/60 pb-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
                        Public Registry Record
                      </span>
                      <h2 className="font-mono text-[14px] leading-[20px] font-bold tabular-nums text-on-surface">
                        {featuredCert.certificateId}
                      </h2>
                    </div>
                    <StatusBadge status={featuredCert.status} showIcon />
                  </header>

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
                    <div className="flex flex-col gap-1">
                      <dt className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                        Holder Name
                      </dt>
                      <dd className="font-body text-[15px] leading-[22px] text-on-surface">
                        {featuredCert.name}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                      <dt className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                        Issued On
                      </dt>
                      <dd className="font-mono text-[14px] leading-[20px] tabular-nums text-on-surface">
                        {featuredCert.issuedOn}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                      <dt className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                        Phone
                      </dt>
                      <dd className="font-mono text-[14px] leading-[20px] tabular-nums text-on-surface">
                        {featuredCert.phone}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1">
                      <dt className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                        Status
                      </dt>
                      <dd className="font-body text-[15px] leading-[22px] text-on-surface">
                        {featuredCert.status}
                      </dd>
                    </div>
                  </dl>
                </>
              ) : (
                <div className="flex flex-col gap-2 py-4">
                  <span className="font-label text-[12px] font-semibold text-on-surface-variant">
                    Live Public Registry
                  </span>
                  <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">
                    Verify issued certificates or track submitted applications directly against the CredVault database.
                  </p>
                </div>
              )}

              <div className="rounded-[8px] bg-surface-container-low px-4 py-3 flex items-center justify-between gap-3">
                <span className="font-body text-[13px] leading-[18px] text-on-surface-variant">
                  Instant public verification enabled
                </span>
                <Link
                  to={
                    featuredCert
                      ? `/verify?id=${encodeURIComponent(featuredCert.certificateId)}`
                      : '/verify'
                  }
                  className="font-label text-[12px] leading-[16px] font-semibold text-secondary hover:underline whitespace-nowrap"
                >
                  Check an ID
                </Link>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </CitizenLayout>
  );
}
