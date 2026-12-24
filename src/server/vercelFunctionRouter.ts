import express from 'express';
import type { IRouter, Request, Response, NextFunction } from 'express';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import generatePricingAccessLink from '../../api/generate-pricing-access-link.js';
import getStarted from '../../api/get-started.js';
import health from '../../api/health.js';
import inspectNotionLead from '../../api/inspect-notion-lead.js';
import pricingRegistration from '../../api/pricing-registration.js';
import updateNotionSchema from '../../api/update-notion-je-leads-schema.js';
import verifyExternalPortalAccess from '../../api/verify-external-portal-access.js';
import verifyPricingAccess from '../../api/verify-pricing-access.js';
import pilotQueue from '../../api/internal/pilot-requests.js';
import pilotDetail from '../../api/internal/pilot-requests/[submissionId].js';
import pilotAction from '../../api/internal/pilot-requests/[submissionId]/[action].js';
import event from '../../api/event.js';
import go from '../../api/go.js';
import goZalo from '../../api/go/zalo.js';
import lemonsqueezyWebhook from '../../api/lemonsqueezy-webhook.js';
import digitalOrders from '../../api/internal/digital-orders.js';
import orderCheck from '../../api/order-check.js';
import orderDownload from '../../api/order-download.js';
import orderFile from '../../api/order-file.js';
import samplePack from '../../api/sample-pack.js';
import sepayWebhook from '../../api/sepay-webhook.js';
import storyClubPaid from '../../api/story-club-paid.js';
import storyClubStatus from '../../api/story-club/status.js';

type VercelHandler = (req: VercelRequest, res: VercelResponse) => unknown;

export const vercelFunctionRoutes: ReadonlyArray<{ path: string; handler: VercelHandler; rawBody?: boolean }> = [
  { path: '/api/health', handler: health },
  { path: '/api/verify-pricing-access', handler: verifyPricingAccess },
  { path: '/api/verify-external-portal-access', handler: verifyExternalPortalAccess },
  { path: '/api/generate-pricing-access-link', handler: generatePricingAccessLink },
  { path: '/api/internal/pilot-requests', handler: pilotQueue },
  { path: '/api/internal/pilot-requests/:submissionId', handler: pilotDetail },
  { path: '/api/internal/pilot-requests/:submissionId/:action', handler: pilotAction },
  { path: '/api/get-started', handler: getStarted },
  { path: '/api/pricing-registration', handler: pricingRegistration },
  { path: '/api/inspect-notion-lead', handler: inspectNotionLead },
  { path: '/api/update-notion-je-leads-schema', handler: updateNotionSchema },
  { path: '/api/event', handler: event },
  { path: '/api/go', handler: go },
  { path: '/api/go/zalo', handler: goZalo },
  { path: '/api/lemonsqueezy-webhook', handler: lemonsqueezyWebhook, rawBody: true },
  { path: '/api/internal/digital-orders', handler: digitalOrders },
  { path: '/api/order-check', handler: orderCheck },
  { path: '/api/order-download', handler: orderDownload },
  { path: '/api/order-file', handler: orderFile },
  { path: '/api/sample-pack', handler: samplePack },
  { path: '/api/sepay-webhook', handler: sepayWebhook },
  { path: '/api/story-club-paid', handler: storyClubPaid },
  { path: '/api/story-club/status', handler: storyClubStatus },
];

function asVercelRequest(req: Request): VercelRequest {
  const query = { ...req.query, ...req.params } as VercelRequest['query'];
  Object.defineProperty(req, 'query', { configurable: true, value: query });
  return req as unknown as VercelRequest;
}

function asVercelResponse(res: Response): VercelResponse {
  return res as unknown as VercelResponse;
}

// Bodies are parsed only for the function that receives them (as @vercel/node does), so a request that a rewrite
// proxies to another app (e.g. a POST to /ai-speaking/api/...) keeps its raw body stream.
const parseJson = express.json({ limit: '1mb' });
const parseForm = express.urlencoded({ extended: false, limit: '1mb' });

export function mountVercelApiFunctions(app: IRouter) {
  for (const route of vercelFunctionRoutes) {
    // rawBody mirrors the function's `config.api.bodyParser = false`: it verifies a signature over the stream.
    const parsers = route.rawBody ? [] : [parseJson, parseForm];
    app.all(route.path, ...parsers, (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(route.handler(asVercelRequest(req), asVercelResponse(res))).catch(next);
    });
  }
}
