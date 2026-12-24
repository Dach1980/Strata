import { useState } from 'react';
import { tr } from '../lib/i18n';
import { pauseServing, useStore } from '../lib/store';
import { CopyBtn } from './CopyBtn';
import { ErrorNotice } from './ui';

/** A local OpenAI-compatible API switch. The host listener stays alive for the Strata window; this only gates /v1 clients. */
export function ApiServerSetting() {
    const serving = useStore(s => s.serving);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const enabled = !!serving && !serving.pauseServing;
    const url = serving?.localUrl ?? serving?.baseUrl ?? '';

    async function changeEnabled(next: boolean) {
        setPending(true);
        setError('');
        try {
            await pauseServing(!next);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Could not change the API server state.');
        }
        finally {
            setPending(false);
        }
    }

    return <div className="stack">
        <div className="row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <span>{tr(enabled ? 'Enabled' : 'Disabled')}</span>
            <button type="button" className="st-toggle" role="switch" aria-checked={enabled} aria-label={tr('API server for local models')} disabled={!serving || pending} onClick={() => void changeEnabled(!enabled)} />
        </div>
        <label className="input-field">
            <span>{tr('API base URL')}</span>
            <span className="row">
                <input className="st-input" type="url" readOnly value={url} placeholder={tr('Waiting for local API…')} spellCheck={false} aria-label={tr('API base URL')} />
                <CopyBtn text={url} label="API base URL" title="Copy API base URL" disabled={!url} />
            </span>
        </label>
        <span className="xs muted">{tr(enabled
            ? 'Use this URL in Goose or another OpenAI-compatible client. The URL follows the current App port.'
            : 'API requests are blocked while this is off. The Strata window and loaded model keep running.')}</span>
        {error ? <ErrorNotice message={error} onDismiss={() => setError('')} /> : null}
    </div>;
}
