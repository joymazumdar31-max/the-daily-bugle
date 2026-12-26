import { describe, expect, it } from 'vitest';
import { parseRssXml } from '@/lib/providers/rss-provider';

const SAMPLE_RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>World news | The Guardian</title>
    <item>
      <title><![CDATA[Global climate summit reaches new renewable energy accord]]></title>
      <link>https://www.theguardian.com/environment/2026/dec/26/climate-summit</link>
      <description><![CDATA[<p>Delegates from 120 nations agreed on grid storage targets for 2035.</p><p>Energy ministers called the framework a pragmatic milestone.</p>]]></description>
      <pubDate>Sat, 26 Dec 2026 09:00:00 GMT</pubDate>
      <dc:creator>Editorial Correspondent</dc:creator>
      <category>Climate</category>
      <media:content width="1000" url="https://media.guim.co.uk/example-high.jpg" />
      <media:content width="140" url="https://media.guim.co.uk/example-low.jpg" />
    </item>
  </channel>
</rss>`;

describe('RSS XML Parser & Normalizer', () => {
  it('parses RSS items, selects highest-resolution media image, and normalizes paragraphs', () => {
    const articles = parseRssXml(SAMPLE_RSS, 'environment', 'Environment', 'The Guardian');
    expect(articles).toHaveLength(1);
    const article = articles[0];
    expect(article.title).toBe('Global climate summit reaches new renewable energy accord');
    expect(article.author).toBe('Editorial Correspondent');
    expect(article.imageUrl).toBe('https://media.guim.co.uk/example-high.jpg');
    expect(article.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(article.source.name).toBe('The Guardian');
    expect(article.tags).toContain('Climate');
  });
});
