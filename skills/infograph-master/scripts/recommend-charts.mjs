#!/usr/bin/env node
import { forwardScript } from './_forward.mjs';
forwardScript(import.meta.url, 'recommend-charts.mjs');
