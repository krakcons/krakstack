# KrakStack Provider

`KrakstackProvider` supplies shared configuration to KrakStack components without requiring repetitive props. Pass the active application locale once near the root. Explicit component props still take precedence over provider values. The provider is SSR-safe and does not create a client-only rendering boundary.
