# frozen_string_literal: true

# Korean and English versions of the site, switched with the language
# bar at the bottom of the sidebar.
#
# A page under /en/ is the English version of the page at the same address
# without /en (/en/posts/x/ and /posts/x/). For posts, the same file name in
# _en_posts/ is all it takes. The map and both language versions of each
# archive share the stations in _data/routes.json and _data/study.yml.

module Translations
  class << self
    attr_accessor :by_url
  end

  class Generator < Jekyll::Generator
    def generate(site)
      routes = site.data.fetch("routes")
      # Knowledge has hand-written Korean pages and can also host shared stops.
      routes.find { |r| r["slug"] == "study" }["stops"] = site.data.fetch("study")
      link_shared_stops(routes)
      routes.each do |route|
        group = route.fetch("slug")
        next if group == "research" # All CV sections live on the Research page.

        site.data[group] = route.fetch("stops") unless group == "study"
        route["stops"].each do |stop|
          add_archive(site, route, stop, "ko") unless group == "study"
          add_archive(site, route, stop, "en")
        end
      end

      # Keep former station URLs in the same language as the visitor's bookmark.
      redirects = {
        "code/web" => "code", "code/apps" => "code", "code/games" => "code",
        "code/tools" => "code", "code/playground" => "code",
        "writing/reviews" => "writing/musings", "writing/taste" => "writing/musings",
        "writing/essays" => "writing/musings",
        "writing/behind-the-music" => "writing", "writing/behind-the-scenes" => "writing",
        "music/sketches" => "music", "music/behind-the-music" => "music", "music/soundtracks" => "music",
        "films/short-films" => "films", "films/soundtracks" => "films",
        "films/animations" => "films", "films/visual-experiments" => "films",
        "films/behind-the-scenes" => "films"
      }
      { "ko" => "", "en" => "en/" }.each do |lang, prefix|
        label = lang == "en" ? "Continue" : "이동하기"
        redirects.each do |source, destination|
          target = "#{site.config["baseurl"]}/#{prefix}#{destination}/"
          page = Jekyll::PageWithoutAFile.new(site, site.source, "#{prefix}#{source}", "index.html")
          page.data.merge!("layout" => "none", "sitemap" => false)
          page.content = <<~HTML
            <!doctype html><html lang="#{lang}"><head><meta charset="utf-8">
            <title>#{label}</title><meta http-equiv="refresh" content="0; url=#{target}">
            <link rel="canonical" href="#{site.config["url"]}#{target}"></head>
            <body><a href="#{target}">#{label}</a></body></html>
          HTML
          site.pages << page
        end
      end

      # English posts belong to the same series as the Korean ones.
      korean = site.posts.docs.to_h { |p| [p.basename, p] }
      site.collections["en_posts"].docs.each do |post|
        original = korean[post.basename]
        if original
          post.data["series"] = original.data["series"]
        else
          Jekyll.logger.warn "Translations:", "no Korean post named #{post.basename}"
        end
      end
    end

    private

    # Both category indexes use the original archive. Keep the other URL
    # available for direct links and pair it with its own translation.
    def link_shared_stops(routes)
      lines = routes.to_h { |route| [route.fetch("slug"), route] }
      routes.each do |line|
        Array(line["stops"]).each do |stop|
          next unless stop["shared_from"]

          source = lines.fetch(stop["shared_from"])
          original = source.fetch("stops").find { |s| s["slug"] == stop["slug"] }
          raise "Unknown shared station: #{stop["slug"]}" unless original

          stop.merge!(original)
          stop["other_line"] = source.slice("slug", "title")
          original["other_line"] = line.slice("slug", "title", "color", "dark")
        end
      end
    end

    def add_archive(site, route, stop, lang)
      group = route.fetch("slug")
      slug = stop.fetch("slug")
      english = lang == "en"
      path = [english ? "en" : nil, group, slug].compact.join("/")
      page = Jekyll::PageWithoutAFile.new(site, site.source, path, "index.html")
      page.content = %({% include series-posts.html group="#{group}" name="#{route["title"]}" %})
      page.data.merge!(
        "layout" => "page", "series" => slug,
        "title" => (english && stop["title_en"]) || stop["title"],
        "description" => (english && stop["desc_en"]) || stop["desc"]
      )
      page.data.merge!("lang" => "en", "locale" => "en_US") if english
      site.pages << page
    end
  end

  def self.pair(site)
    self.by_url = (site.pages + site.documents).to_h { |p| [p.url, p] }
    by_url.each do |url, en|
      next unless url.start_with?("/en/") && url.end_with?("/")

      ko = by_url[url.delete_prefix("/en")]
      next unless ko

      ko.data["translation"] = en.data["translation"] = { "ko" => ko.url, "en" => url }
    end
  end

  def self.finish(page)
    return unless page.output&.include?('id="sidebar"')

    page.data["lang"] == "en" ? to_english(page) : to_korean(page)
    bar = toggle(page)
    return if page.output.sub!('<div class="sidebar-bottom') { |bottom| bar + bottom }

    Jekyll.logger.warn "Translations:", "no place for the language bar in #{page.url}"
  end

  def self.toggle(page)
    base = page.site.config["baseurl"]
    pair = page.data["translation"]
    if page.data["lang"] == "en"
      url = pair ? pair["ko"] : "/"
      %(<a class="lang-toggle" lang="ko" hreflang="ko" href="#{base}#{url}" aria-label="한국어로 보기" title="한국어로 보기"><span>한국어</span><span class="on">English</span></a>)
    else
      is_post = page.respond_to?(:collection) && page.collection.label == "posts"
      url = pair ? pair["en"] : "/en/#{"#korean-only" if is_post}"
      %(<a class="lang-toggle" lang="ko" hreflang="en" href="#{base}#{url}" aria-label="영어로 보기" title="영어로 보기"><span class="on">한국어</span><span>영어</span></a>)
    end
  end

  # Chirpy hard-codes some accessibility labels and credits in the theme.
  # Keep the link targets, IDs and article text unchanged.
  def self.to_korean(page)
    config = page.site.config
    labels = page.site.data["locales"].fetch(config["lang"]).fetch("aria")
    page.output.gsub!(/aria-label="([^"]+)"/) do |attr|
      label = labels[$1]
      label ? %(aria-label="#{CGI.escapeHTML(label)}") : attr
    end

    profile = config["social"]["links"].first
    page.output.gsub!(%(<a href="#{profile}">#{config["social"]["name"]}</a>),
                      %(<a href="#{profile}">#{config["tagline"]}</a>))
    page.output.sub!(%r{<footer\b.*?</footer>}m) do |footer|
      footer.gsub(">Jekyll</a>", ">지킬</a>").gsub(">Chirpy</a>", ">처피</a>")
    end
  end

  # Swap the site-wide names, links, post lists and search on English pages.
  def self.to_english(page)
    config = page.site.config
    head, body = page.output.split("<body", 2)
    return unless body

    names = { config["title"] => config["title_en"], config["tagline"] => config["tagline_en"] }
    names.each do |ko, en|
      head = head.gsub(ko, en)
      body = body.gsub(/(class="site-(?:title|subtitle)[^>]*>|id="topbar-title">)\s*#{Regexp.escape(ko)}/) { $1 + en }
    end

    body = body.gsub(/<section id="access-lastmod">.*?<\/section>/m) { |list| recent(page.site, list) }
    body = body.gsub(/<section>\s*<h2 class="panel-heading">(?:(?!<\/section>).)*post-tag.*?<\/section>/m, "")
    body = body.gsub("/assets/js/data/search.json", "/en/search.json")

    root = /(?:#{Regexp.escape(config["url"])})?#{Regexp.escape(config["baseurl"].to_s)}/
    body = body.gsub(/href="#{root}(\/[^"#]*)/) do |link|
      by_url.key?("/en#{$1}") ? %(href="#{config["baseurl"]}/en#{$1}) : link
    end
    body = body.gsub(/<li class="nav-item">(\s*<a href="#{Regexp.escape("#{config["baseurl"]}#{page.url}")}")/) do
      %(<li class="nav-item active">#{$1})
    end

    page.output = "#{head}<body#{body}"
  end

  def self.recent(site, list)
    posts = site.collections["en_posts"].docs.sort_by(&:date).reverse.first(5)
    return "" if posts.empty?

    items = posts.map do |p|
      %(<li class="text-truncate lh-lg"><a href="#{site.config["baseurl"]}#{p.url}">#{CGI.escapeHTML(p.data["title"])}</a></li>)
    end
    list.sub(/(<ul[^>]*>).*<\/ul>/m) { "#{$1}#{items.join}</ul>" }
  end
end

Jekyll::Hooks.register(:site, :pre_render) { |site| Translations.pair(site) }
Jekyll::Hooks.register(%i[pages documents], :post_render) { |page| Translations.finish(page) }
