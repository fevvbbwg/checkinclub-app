import * as React from 'react';
import { remapColorValue, remapStyle } from './colorRemap';

function patchProps(props: any) {
    if (!props || typeof props !== 'object') return props;

    const style = props.style;
    const next = remapStyle(style);

    const placeholder = props.placeholderTextColor;
    const nextPlaceholder = typeof placeholder === 'string'
        ? remapColorValue(placeholder)
        : placeholder;

    if (next === style && nextPlaceholder === placeholder) return props;

    const out = { ...props, style: next };
    if (nextPlaceholder !== placeholder) out.placeholderTextColor = nextPlaceholder;
    return out;
}

function wrap(fn: any) {
    return function patched(this: any, type: any, props: any, ...rest: any[]) {
        return fn.call(this, type, patchProps(props), ...rest);
    };
}

function patchModule(mod: any, keys: string[]) {
    if (!mod || mod.__ccStylePatched) return;
    keys.forEach((key) => {
        if (typeof mod[key] === 'function') {
            try { mod[key] = wrap(mod[key]); } catch {}
        }
    });
    try { mod.__ccStylePatched = true; } catch {}
}

try { patchModule(require('react/jsx-runtime'), ['jsx', 'jsxs']); } catch {}
try { patchModule(require('react/jsx-dev-runtime'), ['jsxDEV']); } catch {}
patchModule(React as any, ['createElement']);

export {};
