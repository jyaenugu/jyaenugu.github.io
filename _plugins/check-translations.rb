# frozen_string_literal: true

# Check Chirpy's rendered navigation in both languages in the Pages build.
if ENV["GITHUB_ACTIONS"]
  Jekyll::Hooks.register(:site, :post_render) do |site|
    require "nokogiri"

    checked = redirects = 0
    base = site.config["baseurl"]
    home_caption = "Knowledge as a Creative Medium"
    pages = Translations.by_url
    pages.each do |url, page|
      pair = page.data["translation"]
      next unless pair

      english = url.start_with?("/en/")
      root = english ? "/en/" : "/"
      doc = Nokogiri::HTML5.parse(page.output)
      if page.data["layout"] == "none"
        href = doc.at_css("a[href]")&.[]("href").to_s
        dest = href.delete_prefix(base)
        refresh = doc.at_css('meta[http-equiv="refresh"]')&.[]("content")
        unless pages[dest] && pages[dest].data["layout"] != "none" &&
               dest.start_with?("/en/") == english && refresh == "0; url=#{href}"
          raise "Invalid redirect at #{url} to #{href}"
        end
        redirects += 1
        next
      end

      target = english ? "ko" : "en"
      switch = doc.at_css("a.lang-toggle")
      unless switch && switch["hreflang"] == target && switch["href"] == base + pair[target]
        raise "Invalid language switch at #{url}"
      end
      checked += 1

      locale = site.data["locales"][english ? "en" : site.config["lang"]]
      menu = doc.css("#sidebar nav a.nav-link")
      names = %w[home study works about].map { |key| locale["tabs"].fetch(key).downcase }
      labels = menu.map { |a| a.at_css("span").text.strip.downcase }
      paths = ["", "study/", "works/", "about/"].map { |suffix| base + root + suffix }
      unless labels == names && menu.map { |a| a["href"] } == paths
        raise "Check sidebar at #{url} (#{labels.join(', ')})"
      end
      unless english
        ui = doc.css("#sidebar, #topbar, footer, .studio-home, .study-back, .study-title, .research-cv h2")
        words = url == root ? ui.text.sub(home_caption, "") : ui.text
        remaining = words.scan(/[A-Za-z]+/).uniq
        Jekyll.logger.warn "Translations:", "English in #{url}: #{remaining.join(', ')}" unless remaining.empty?
      end

      if url == root
        hint = doc.at_css("#search-input")&.[]("placeholder").to_s
        raise "Check search at #{url}" unless hint.start_with?(locale["search"]["hint"].capitalize)

        home = doc.at_css("main .studio-home")
        exhibit = home&.at_css("figure.lit-exhibit")
        unless exhibit && exhibit.at_css('svg[role="img"] path') && exhibit.at_css("svg rect") &&
               exhibit.at_css("figcaption")&.text&.strip == home_caption
          raise "Check the LiT mark and caption at #{url}"
        end

        unless site.config["show_home_shelf"]
          unless home.element_children.size == 1 && home.text.strip == home_caption
            raise "Expected only the LiT exhibit at #{url}"
          end
          Jekyll.logger.info "Translations:", "#{url} LiT exhibit, sidebar: #{labels.join(', ')}"
          next
        end

        expected = %w[study works].flat_map do |group|
          [group] + site.data.fetch(group).map { |s| "#{group}/#{s["slug"]}" }
        end
        covers = doc.css(".home-shelf a.home-book")
        unless covers.size == 3 && covers.all? { |a| a.at_css(".book-title") && a.at_css("svg path, svg ellipse") }
          raise "Check book covers at #{url}"
        end
        links = doc.css(".studio-home a").map { |a| a["href"] }
        raise "Check home links at #{url}" unless links == expected.map { |path| "#{base}#{root}#{path}/" }

        Jekyll.logger.info "Translations:", "#{url} sidebar: #{labels.join(', ')}, #{links.size} home links"
      elsif [root + "study/", root + "works/"].include?(url)
        series = site.data.fetch(url.split("/").last)
        links = doc.css(".study-list a.study-title").map { |a| a["href"] }
        raise "Check series at #{url}" unless links == series.map { |s| "#{base}#{url}#{s["slug"]}/" }

        Jekyll.logger.info "Translations:", "#{url} #{links.size} series"
      end
    end
    Jekyll.logger.info "Translations:", "Checked #{checked} language switches and #{redirects} redirects"
  end
end
