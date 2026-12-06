import { FiDownload, FiExternalLink, FiFileText } from 'react-icons/fi';
import { getResumeDownloadUrl } from '../services/mediaHelpers';

export default function Resume({ resumeUrl, name }) {
  if (!resumeUrl) return null;
  const downloadUrl = getResumeDownloadUrl(resumeUrl);
  const label = name || 'Fazal Hadi';

  return (
    <section id="resume" className="section">
      <div className="container narrow">
        <div className="resume-head">
          <div>
            <h2 className="section-title">Resume</h2>
            <p className="muted">View or download {label}’s full resume (PDF).</p>
          </div>
          <div className="resume-actions">
            <a href={resumeUrl} className="btn btn-ghost sm" target="_blank" rel="noreferrer">
              <FiExternalLink aria-hidden="true" /> Open PDF
            </a>
            <a href={downloadUrl} className="btn btn-primary sm" download>
              <FiDownload aria-hidden="true" /> Download PDF
            </a>
          </div>
        </div>
        <div className="resume-frame">
          <iframe src={`${resumeUrl}#view=FitH`} title={`${label} Resume (PDF)`} loading="lazy" />
          <div className="resume-fallback">
            <FiFileText aria-hidden="true" />
            <span>Preview unavailable on this browser?</span>
            <a href={resumeUrl} className="btn btn-ghost sm" target="_blank" rel="noreferrer">Open Resume PDF</a>
          </div>
        </div>
      </div>
    </section>
  );
}
