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
      paths = ["", "study/", "works/", "about/"].map { |suffix| base + root + suffix }
      menu = doc.css("#sidebar nav a.nav-link")
      names = [locale["tabs"]["home"], "Loss in Translation", "쟤누구씨 이야기", locale["tabs"]["about"]]
      labels = menu.map { |a| a.at_css("span").text.strip }
      unless labels == names && menu.map { |a| a["href"] } == paths
        raise "Check sidebar at #{url} (#{labels.join(', ')})"
      end
      if url == root
        panels = doc.css("main .lit-split .split-panel")
        links = panels.css("a.split-link")
        brand = doc.at_css("#sidebar #topbar-title")
        unless brand && brand["href"] == paths.first && brand.text.strip == site.config["tagline_en"] &&
               panels.map { |p| p["data-panel"] } == %w[study works] &&
               links.map { |a| a["href"] } == paths[1, 2] &&
               links.map { |a| a["aria-label"] } == names[1, 2] &&
               links.map { |a| a.text.strip } == names[1, 2]
          raise "Check home navigation at #{url}"
        end
      elsif doc.at_css("main .lit-split")
        raise "Unexpected split exhibit at #{url}"
      elsif url.start_with?(root + "works/")
        brand = doc.at_css("#sidebar a.works-brand")
        unless brand && brand["href"] == base + root && brand["aria-label"].include?(names[2]) &&
               brand.at_css("svg.works-logo path") && brand.at_css("svg rect[fill='#FFCA08']") &&
               !doc.at_css("#sidebar .lit-brand")
          raise "Check the Works banner and home link at #{url}"
        end
      end
      unless english
        ui = doc.css("#sidebar, #topbar, footer, .studio-home, .study-back, .study-title, .research-cv h2")
        words = url == root ? ui.text.sub(home_caption, "") : ui.text
        remaining = words.gsub(names[1], "").scan(/[A-Za-z]+/).uniq
        Jekyll.logger.warn "Translations:", "English in #{url}: #{remaining.join(', ')}" unless remaining.empty?
      end

      if url == root
        hint = doc.at_css("#search-input")&.[]("placeholder").to_s
        raise "Check search at #{url}" unless hint.start_with?(locale["search"]["hint"].capitalize)

        home = doc.at_css("main .studio-home")
        split = home&.at_css(".lit-split")
        unless split && split.at_css(".split-motto")&.text&.strip == home_caption &&
               panels.all? { |p| p.at_css(".split-art svg rect") && p.at_css("button.split-replay") } &&
               panels.first.at_css(".split-art svg path") &&
               panels.last.at_css(".split-art svg rect[transform]")&.[]("transform").to_s.include?("rotate(-17.7)") &&
               split.at_css("button.split-sound")&.[]("aria-pressed") == "false"
          raise "Check both home logos, replay buttons, sound and caption at #{url}"
        end

        unless site.config["show_home_shelf"]
          raise "Expected only the split exhibit at #{url}" unless home.element_children.size == 1

          Jekyll.logger.info "Translations:", "#{url} LiT and 쟤누구씨 이야기, links: #{paths.join(', ')}"
          next
        end

        expected = %w[study works].flat_map do |group|
          [group] + site.data.fetch(group).map { |s| "#{group}/#{s["slug"]}" }
        end
        covers = doc.css(".home-shelf a.home-book")
        unless covers.size == 3 && covers.all? { |a| a.at_css(".book-title") && a.at_css("svg path, svg ellipse") }
          raise "Check book covers at #{url}"
        end
        links = doc.css(".studio-home > section a").map { |a| a["href"] }
        raise "Check home links at #{url}" unless links == expected.map { |path| "#{base}#{root}#{path}/" }

        Jekyll.logger.info "Translations:", "#{url} #{links.size} shelf links"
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
