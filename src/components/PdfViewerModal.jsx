import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
    ChevronLeft,
    ChevronRight,
    Download,
    ExternalLink,
    LoaderCircle,
    Minus,
    Plus,
    Share2,
    X,
} from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import './PdfViewerModal.css';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const PdfViewerModal = ({
    isOpen,
    file,
    title = 'Document PDF',
    fileName = 'document.pdf',
    onClose,
    onDownload,
    onShare,
}) => {
    const stageRef = useRef(null);
    const [stageWidth, setStageWidth] = useState(0);
    const [pageCount, setPageCount] = useState(0);
    const [pageNumber, setPageNumber] = useState(1);
    const [zoom, setZoom] = useState(1);

    useEffect(() => {
        if (!isOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    useEffect(() => {
        if (!isOpen || !stageRef.current) return undefined;

        const observer = new ResizeObserver(([entry]) => {
            setStageWidth(entry.contentRect.width);
        });
        observer.observe(stageRef.current);
        return () => observer.disconnect();
    }, [isOpen]);

    if (!isOpen || !file) return null;

    const pageWidth = Math.max(240, Math.min(stageWidth - 32, 1100));
    const handleDownload = () => {
        if (onDownload) {
            onDownload();
            return;
        }

        const link = document.createElement('a');
        link.href = file;
        link.download = fileName;
        link.rel = 'noopener noreferrer';
        link.click();
    };

    return (
        <div
            className="pdf-viewer-backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section className="pdf-viewer-modal" role="dialog" aria-modal="true" aria-label={title}>
                <header className="pdf-viewer-header">
                    <div className="pdf-viewer-heading">
                        <span className="pdf-viewer-file-icon" aria-hidden="true">PDF</span>
                        <div className="pdf-viewer-title-wrap">
                            <h2 className="pdf-viewer-title">{title}</h2>
                            <p className="pdf-viewer-subtitle">
                                {pageCount ? `${pageCount} page${pageCount === 1 ? '' : 's'}` : 'Chargement du document'}
                            </p>
                        </div>
                    </div>
                    <button className="pdf-viewer-icon-button pdf-viewer-close" type="button" onClick={onClose} aria-label="Fermer" title="Fermer">
                        <X size={20} />
                    </button>
                </header>

                <nav className="pdf-viewer-toolbar" aria-label="Outils du lecteur PDF">
                    <div className="pdf-viewer-controls">
                        <button
                            className="pdf-viewer-icon-button"
                            type="button"
                            onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
                            disabled={pageNumber <= 1 || !pageCount}
                            aria-label="Page précédente"
                            title="Page précédente"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <span className="pdf-viewer-page-count" aria-live="polite">
                            {pageCount ? `${pageNumber} / ${pageCount}` : '-- / --'}
                        </span>
                        <button
                            className="pdf-viewer-icon-button"
                            type="button"
                            onClick={() => setPageNumber((current) => Math.min(pageCount, current + 1))}
                            disabled={pageNumber >= pageCount || !pageCount}
                            aria-label="Page suivante"
                            title="Page suivante"
                        >
                            <ChevronRight size={18} />
                        </button>
                        <span className="pdf-viewer-divider" aria-hidden="true" />
                        <button
                            className="pdf-viewer-icon-button"
                            type="button"
                            onClick={() => setZoom((current) => Math.max(0.6, Number((current - 0.1).toFixed(1))))}
                            disabled={zoom <= 0.6}
                            aria-label="Réduire le zoom"
                            title="Réduire le zoom"
                        >
                            <Minus size={17} />
                        </button>
                        <span className="pdf-viewer-zoom" aria-live="polite">{Math.round(zoom * 100)}%</span>
                        <button
                            className="pdf-viewer-icon-button"
                            type="button"
                            onClick={() => setZoom((current) => Math.min(2, Number((current + 0.1).toFixed(1))))}
                            disabled={zoom >= 2}
                            aria-label="Agrandir le zoom"
                            title="Agrandir le zoom"
                        >
                            <Plus size={17} />
                        </button>
                    </div>

                    <div className="pdf-viewer-actions">
                        {onShare && (
                            <button className="pdf-viewer-action-button" type="button" onClick={onShare}>
                                <Share2 size={17} /> <span>Partager</span>
                            </button>
                        )}
                        <button className="pdf-viewer-action-button" type="button" onClick={handleDownload}>
                            <Download size={17} /> <span>Télécharger</span>
                        </button>
                        <a className="pdf-viewer-icon-button pdf-viewer-open" href={file} target="_blank" rel="noreferrer" aria-label="Ouvrir dans un nouvel onglet" title="Ouvrir dans un nouvel onglet">
                            <ExternalLink size={17} />
                        </a>
                    </div>
                </nav>

                <main className="pdf-viewer-stage" ref={stageRef}>
                    <Document
                        key={file}
                        file={file}
                        onLoadSuccess={({ numPages }) => {
                            setPageCount(numPages);
                            setPageNumber(1);
                        }}
                        loading={(
                            <div className="pdf-viewer-message">
                                <LoaderCircle className="pdf-viewer-spinner" size={28} />
                                <span>Chargement du PDF…</span>
                            </div>
                        )}
                        error={(
                            <div className="pdf-viewer-message" role="alert">
                                <strong>Impossible d’afficher ce PDF dans le lecteur.</strong>
                                <span>Ouvre-le dans un nouvel onglet ou télécharge-le pour le consulter avec une application PDF.</span>
                                <a href={file} target="_blank" rel="noreferrer">Ouvrir le document</a>
                            </div>
                        )}
                    >
                        {stageWidth > 0 && (
                            <Page
                                pageNumber={pageNumber}
                                width={pageWidth}
                                scale={zoom}
                                renderAnnotationLayer
                                renderTextLayer
                                loading={(
                                    <div className="pdf-viewer-message">
                                        <LoaderCircle className="pdf-viewer-spinner" size={28} />
                                        <span>Préparation de la page…</span>
                                    </div>
                                )}
                            />
                        )}
                    </Document>
                </main>
            </section>
        </div>
    );
};

export default PdfViewerModal;
