import { useI18n } from '../i18n/context';
import Icon from './Icon';

export default function Footer() {
  const { t } = useI18n();
  const L = t.footer.links;
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="foot-grid">
          <div className="foot-brand">
            <span className="brand">
              <span className="brand-mark"><Icon name="flask" size={18} stroke={2} /></span>
              PhotonMix
            </span>
            <p>{t.footer.tagline}</p>
          </div>

          <div className="foot-col">
            <h4>{t.footer.product}</h4>
            <a href="#features">{L.features}</a>
            <a href="#demo">{L.api}</a>
            <a href="#pricing">{L.pricing}</a>
            <a href="#how">{L.docs}</a>
          </div>

          <div className="foot-col">
            <h4>{t.footer.company}</h4>
            <a href="#top">{L.about}</a>
            <a href="#top">{L.careers}</a>
            <a href="#cta">{L.contact}</a>
          </div>

          <div className="foot-col">
            <h4>{t.footer.legal}</h4>
            <a href="#top">{L.privacy}</a>
            <a href="#top">{L.terms}</a>
          </div>
        </div>

        <div className="foot-bottom">
          <span>© {year} PhotonMix. {t.footer.rights}</span>
          <span>Made for additive manufacturing R&D</span>
        </div>
      </div>
    </footer>
  );
}
