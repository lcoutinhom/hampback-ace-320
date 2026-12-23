require 'json'
require 'tempfile'

module KitFile
  def self.write(dir, attributes)
    path = File.join(dir, format('kit-%02d.json', attributes.fetch('id')))
    Tempfile.create('kit', dir) do |file|
      file.write(JSON.pretty_generate(attributes))
      file.close
      File.rename(file.path, path)
    end
  end
end
