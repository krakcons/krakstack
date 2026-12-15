import { Layer } from 'effect';
import { Otlp } from '@/services/opentelemetry';
import { HttpApiOtlp } from '@/services/opentelemetry/api';

export const server = HttpApiOtlp.layer.pipe(Layer.provideMerge(Otlp.layer));
