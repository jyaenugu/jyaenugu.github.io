# frozen_string_literal: true

# Check rendered navigation, including Chirpy's own templates. Nokogiri
# is installed with HTMLProofer in the Pages build.
if ENV["GITHUB_ACTIONS"]
  Jekyll::Hooks.register(:site, :post_render) do |site|
    require "nokogiri"

    checked = 0
    Translations.by_url.each do |url, page|
      pair = page.data["translation"]
      next unless pair && page.data["layout"] != "none"

      english = page.data["lang"] == "en"
      target = english ? "ko" : "en"
      doc = Nokogiri::HTML5.parse(page.output)
      switch = doc.at_css("a.lang-toggle")
      unless switch && switch["hreflang"] == target && switch["href"] == site.config["baseurl"] + pair[target]
        Jekyll.logger.warn "Translations:", "Check language switch at #{url}"
      end
      unless english
        ui = doc.css("title, #sidebar, #topbar, footer, .dynamic-title, .route-map, .study-back, .study-title, .research-cv h2")
        remaining = ui.text.scan(/[A-Za-z]+/).uniq
        Jekyll.logger.warn "Translations:", "English in #{url}: #{remaining.join(', ')}" unless remaining.empty?
      end
      checked += 1
      next unless url == "/" || url == "/en/"

      locale = site.data["locales"][english ? "en" : site.config["lang"]]
      hint = doc.at_css("#search-input")&.[]("placeholder").to_s
      unless hint.start_with?(locale["search"]["hint"].capitalize)
        Jekyll.logger.warn "Translations:", "Check search at #{url}"
      end
      names = site.data["routes"].map { |route| locale["tabs"].fetch(route["slug"]) }
      menu = doc.css("#sidebar .nav-link span").map { |node| node.text.strip.downcase }
      cards = doc.css(".home-category span").map { |node| node.text.strip }
      key = doc.css(".route-key a").map { |node| node.text.sub(/\A\s*\d+\s*/, "").strip }
      unless cards == names && key == names && names.all? { |name| menu.include?(name.downcase) }
        Jekyll.logger.warn "Translations:", "Check navigation at #{url} (#{menu.join(', ')})"
      end
      Jekyll.logger.info "Translations:", "#{url} home labels: #{cards.join(', ')}"
    end
    Jekyll.logger.info "Translations:", "Checked #{checked} language switches"
  end
end
