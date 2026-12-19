# Vercel Deployment Context for SYS-SCAN
Last updated: 2025-12-19

## Temporary Deployment (Active)
- URL: https://rushing-sapphire-nmnjwfg.tmp.now
- Status: READY
- Expires: 60 minutes from deployment
- Deploy ID: dpl_DrrQjiMhiYygmeNb27hZDgAtK72E
- Claim URL: https://vercel.com/claim-deployment?code=8226c99b-d7ad-415b-8584-95eb450e51ef

## Vercel Account
- Email: parmajohndev@gmail.com
- User/Team: parmajohndev (personal)
- Team: DogSiblings (Hobby plan)
- Account logged in via browser but NOT linked to CLI

## CLI Login Issue
- `npx vercel whoami` returns "Not authenticated" even after browser login
- `npx vercel login` generates device code but session doesn't sync
- Workaround: `npx vercel deploy --temporary` works anonymously

## Project Config
- vercel.json exists in ~/SYS.SCAN/
- Web export builds successfully via `expo export --platform web`
- Bundle size: ~1.7MB JS web bundle
- Output directory: dist/ (from expo export)

## Next Steps to Make Permanent
1. User must claim deployment via claim URL above
2. Then redeploy with `npx vercel deploy` while logged in via CLI
3. Or use `npx vercel --prod` after CLI login succeeds
