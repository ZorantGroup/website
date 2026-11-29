# Zorant Technology — Website Design Blueprint (V1)

**Reference reviewed:** https://solutichtml.websitelayout.net/index.html  
**Company context:** Zorant Technology, an IT services brand under Zorant Group Private Limited.  
**Positioning:** Modern, practical technology solutions for growing businesses.  
**Design objective:** The confidence, polish and human warmth of a premium international IT-services website, without copying Solutic's layouts, photography, branding or generic agency claims.

## 1. Reference analysis

| Source | What to learn | What not to copy |
|---|---|---|
| [Solutic Home 01](https://solutichtml.websitelayout.net/index.html) | Bright panoramic photographic hero; oversized, readable headline; clean navigation; strong quote CTA; service storytelling | Exact slider treatments, headings, accent colors, photos or compositions |
| [Home 05](https://solutichtml.websitelayout.net/index-05.html) | Numbered service modules and three-stage work process | Generic metrics or vague service descriptions |
| [Home 02](https://solutichtml.websitelayout.net/index-02.html) | Service-led page rhythm and editorial About content | Repeated section patterns or invented enterprise scale |
| [Service overview](https://solutichtml.websitelayout.net/services.html) | A dedicated services index with pathways to individual offerings | Their unrelated service categories |
| [About](https://solutichtml.websitelayout.net/about.html) | Mission, approach and work-process components | Placeholder testimonials, fake team or fictitious stats |
| [Contact](https://solutichtml.websitelayout.net/contact.html) | Clear contact methods and a lead form | Placeholder addresses and telephone numbers |

**Primary creative choice:** Use the polished, people-first feeling of Home 01, the clarity of Home 05's process, and a new Zorant visual language. Use one excellent hero in V1 rather than automatically rotating through multiple generic slides.

## 2. Brand and visual direction

- **Personality:** international, reliable, intelligent, precise, approachable, quietly premium.
- **Color palette (proposed, subject to Zorant brand approval):** Midnight navy `#112B3C` (main type and CTA); blue slate `#36576B` (secondary); warm white `#FAFAF7` (background); cool mist `#EEF3F5` (alternate surface); restrained champagne gold `#C4A46B` (micro-accents). No template coral/pink.
- **Fonts:** Manrope or Plus Jakarta Sans for major headings; Inter for body and interface. Choose one final set to maintain consistency.
- **Spacing:** generous but controlled; maximum content width ~1240px; about 96px section spacing on desktop, 56px on mobile; consistent 12–20px component corner radii.
- **Photography:** bright, believable, global and diverse working professionals; modern but lived-in workplaces; human activity and real screens. Never exaggerate regional/cultural signifiers, use fake logos, depict artificial holograms, or portray generated models as actual Zorant staff.
- **Graphics:** fine lines, restrained image crops, subtle editorial numbering and simple diagrams of actual business processes; no generic illustration explosions.
- **Motion:** subtle reveal-on-scroll, 150–250ms card hover, soft image movement; respect reduced-motion settings.

## 3. Homepage wireframe and sample content

1. **Header** — Zorant Technology wordmark/logo at left, navigation: Home / Services / Solutions / About / Our Approach / Contact. Clear primary CTA: **Let's Talk** or **Get a Quote**. Mobile accessible menu.
2. **Hero** — Large photographic panel with people/activity mostly on the left and a clear, bright text treatment on the right, inspired by the user's Solutic screenshot. Proposed headline: **Technology That Moves Business Forward.** Support text: **From business software to digital experiences, we help organizations build, manage and grow with practical technology solutions.** CTAs: **Explore Services** and **Discuss Your Project**. One static hero in V1; carousel only if justified by content.
3. **Service introduction** — Small eyebrow: WHAT WE DO. Large heading: **Solutions Built Around Real Business Needs.** Three featured service tiles (ERP, E-commerce, Web Development) with meaningful captions.
4. **About snapshot** — Editorial split photo/typography layout. Headline: **Technology with a clear business purpose.** Brief truthful explanation of Zorant Technology and its relationship to Zorant Group. Link to About.
5. **Complete service collection** — Six elegant cards, two rows of three on desktop, no excessive icon art. Each card leads to a detail page.
6. **What sets our approach apart** — Concrete working principles, not unverified achievements: **Understand the need / Design for usability / Build for maintainability / Communicate clearly.**
7. **Our process** — Four numbered steps: **Discover → Plan & Design → Build & Refine → Launch & Support**. Note: service and support commitments require company confirmation.
8. **Industries and use cases** — Retail & commerce; education; operationally complex growing businesses. Present as types of needs that the services address, not proof of past clients.
9. **Selected work** — Only show confirmed authorized real projects or clearly labeled concept demonstrations. If nothing is approved, postpone this section, do not populate fake case studies.
10. **FAQ** — Short answers about discovery, project scope, timelines, support and pricing; do not invent contractual promises.
11. **Final CTA** — Navy surface with focused statement: **Have a business challenge? Let's find a practical solution.** CTA **Start a Conversation**.
12. **Footer** — Zorant Technology, "A Zorant Group company" (verify exact legal wording), all six services, approved contact details, privacy/legal links.

## 4. Confirmed service taxonomy

| Offering | Website-facing description | Useful imagery |
|---|---|---|
| ERP Solutions | Streamline business operations, connected workflows and management visibility. | Real workflow discussion, monitor with restrained operational UI |
| E-commerce Solutions | Build polished online shopping experiences with practical storefront and order-management workflows. | Modern studio/retail brand team reviewing a real product storefront |
| School Management Systems | Organize academic and administrative workflows in a clearer digital environment. | Educators/administrators collaborating with a clean application screen |
| Digital Marketing | Build visibility with thoughtful campaigns, content and measurement. | Creative/marketing team reviewing campaign materials and analytics |
| Web Design & Development | Create responsive business websites and digital experiences tailored to a brand. | Designer/developer discussing a live website on a monitor |
| Hosting Services | Hosting and deployment services for business web experiences. | Calm, professional technical workstation or infrastructure imagery — no cyberpunk visuals |

**Pricing:** do not publish service packages or prices until approved by management. Use enquiry CTAs instead.

## 5. Homepage hero art direction

**Do:** bright, editorial, credible, multicultural human collaboration. The foreground has an obvious focal subject and realistic devices; the composition keeps roughly 40–50% of the frame bright and low-detail so live HTML headline and CTAs stay legible. Use CSS gradients or a dedicated text panel to create legibility rather than generating an enormous dark void inside the photo. Neutral office with restrained navy/gold touches; realistic world-class service-company photography.

**Do not:** lean on India-specific dress or landmarks, staged high-fives, gift-wrap product imagery, call-centre visuals, oversized fake data dashboards, illegible UI text baked into image, fake corporate logos or unrealistic holograms.

**Recommended image set:** 1 homepage hero + 6 category illustrations/photos + 1 About photo + 1 Contact/support photo. Crop each at desktop and mobile sizes. Keep text, logos and calls to action out of image assets.

## 6. Navigation / sitemap

- `/` — Home
- `/services` — All services
- `/services/erp-solutions`
- `/services/ecommerce-solutions`
- `/services/school-management`
- `/services/digital-marketing`
- `/services/web-design-development`
- `/services/hosting`
- `/about` — About Zorant
- `/approach` — How we work
- `/contact` — Enquiry form
- `/work` — **Optional** only when approved actual projects exist
- `/insights` — **Optional** only when editorial posts are ready
- `/privacy` — Suitable approved privacy information

## 7. Visual and implementation acceptance criteria

- Feels like a real, globally relevant technology consultancy, not an anonymous generic template.
- Company name and service labels are precise and consistent; no invented credentials, counts, reviews, partners, case studies or team identities.
- Header and hero are easy to understand within a few seconds on desktop and mobile.
- Hero has a single strong message and CTA; image and headline do not compete.
- All six services are easy to discover, and each leads to clear, differentiated details.
- Optimized responsive images (AVIF/WebP where possible); responsive crops; no text baked into photos.
- Accessible navigation, keyboard-visible focus, sufficient contrast, reduced-motion option, readable form labels.
- Functional contact form with validation and abuse prevention, connected only after destination email/service is approved.
- The design is implemented in the current project stack; no repository initialization or remote Git activity until requested.
- Test at common mobile, tablet, and desktop widths before sign-off.

## 8. Suggested design workflow

**Stage A — Direction approval:** settle headline, visual style, hero reference and brand colors.  
**Stage B — Google Stitch:** one full responsive homepage mockup; iterate against brand-specific criteria.  
**Stage C — Visual assets:** prepare editorial hero and six service images with consistent color treatment.  
**Stage D — Implementation:** build real page layout and interaction in the existing application, avoiding demo filler.  
**Stage E — Inner pages and QA:** six service details, About, Approach, Contact and responsive/accessibility review.

### Initial Google Stitch homepage prompt

Design a sophisticated, fully responsive homepage for **Zorant Technology**, an IT services brand within **Zorant Group Private Limited**. The brand provides **ERP Solutions, E-commerce Solutions, School Management Systems, Digital Marketing, Web Design & Development, and Hosting Services**. Use the broad quality and editorial sophistication of the Solutic IT Services Home 01 reference, but create a distinctly original layout and identity.

Visual language: bright, premium, modern international corporate website. Warm white backgrounds, deep navy typography, muted slate surfaces and rare champagne-gold details. Large beautiful, realistic, diverse global corporate photography with naturally working people; avoid regional stereotypes and fake UI. The hero should feel like a polished editorial photograph, with subjects concentrated mostly on the left and an airy, bright content area on the right. Set HTML headline and buttons on the layout, not in the photo. Hero copy: "Technology That Moves Business Forward." Two calls to action: "Explore Services" and "Discuss Your Project".

Create a distinctive header with Zorant identity and an inquiry CTA. Follow with service highlights, About section, six-service grid, clear principles, 4-step working process, use-case spotlight, practical FAQ, strong contact CTA and footer. Use generous typography, asymmetrical but controlled compositions, excellent spacing and carefully designed cards, with small interactive hover/scroll states. Prioritize visible differentiation from stock agency templates; no filler testimonials, fake metrics, imaginary partners, invented staff or generic jargon. Make a **single responsive page design** suitable for desktop, tablet and mobile, not separate unrelated variants. Keep all six service names accurate. Pricing/packages are not finalized and must not appear.

## 9. Items for manager confirmation before publication

- Exact approved logo and brand color rules.
- Preferred public company naming: "Zorant Technology" vs any legal requirement to show "Zorant Group Private Limited" in masthead or only footer.
- Approved contact email, phone, location and form destination.
- Whether any real projects, testimonials, partnerships, team profiles or support commitments may be published.
- Hosting plans, pricing and support scope (currently unconfirmed).

**Decision for V1:** Design and implement the original homepage first. Do not copy Solutic proprietary photo assets or rely on the demo's filler content.
