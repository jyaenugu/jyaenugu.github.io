# frozen_string_literal: true

require "digest/sha2"

# Chirpy links the main stylesheet by a stable name. Keep that link in the
# theme and refresh the cached CSS only when the layout source changes.
Jekyll::Hooks.register :site, :post_render do |site|
  path = "assets/css/#{site.config.fetch('theme')}"
  version = Digest::SHA256.file(site.in_source_dir("#{path}.scss")).hexdigest[0, 12]
  url = "#{site.config['baseurl']}/#{path}.css"
  (site.pages + site.documents).each do |page|
    next unless page.output&.include?('id="sidebar"')

    page.output.sub!(%(href="#{url}"), %(href="#{url}?v=#{version}"))
  end
end
