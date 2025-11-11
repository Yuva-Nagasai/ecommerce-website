import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

export function SEOHead({ 
  title = "Nano Flows - Premium Digital Products Marketplace",
  description = "Discover premium digital products including UI kits, templates, plugins, AI tools, and more. High-quality digital assets for developers and designers.",
  image = "/attached_assets/stock_images/modern_digital_marke_8c277cbd.jpg",
  url = typeof window !== 'undefined' ? window.location.href : "https://nanoflows.com",
  type = "website"
}: SEOHeadProps) {
  const siteName = "Nano Flows";
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content={siteName} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Additional SEO */}
      <meta name="author" content="Nano Flows" />
      <meta name="keywords" content="digital products, UI kits, templates, plugins, AI tools, code scripts, mobile apps, marketplace" />
      <meta name="theme-color" content="#4f46e5" />
    </Helmet>
  );
}

