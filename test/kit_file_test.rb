require 'minitest/autorun'
require 'tmpdir'
require 'json'
require_relative '../app/models/kit_file'

class KitFileTest < Minitest::Test
  def test_export
    Dir.mktmpdir do |dir|
      kit = {'id'=>1,'name'=>'Caixa','zones'=>Array.new(17) { {'note'=>38} }}
      KitFile.write(dir,kit)
      path = File.join(dir,'kit-01.json')
      assert_equal kit, JSON.parse(File.read(path))
      kit['name'] = 'Rock'
      KitFile.write(dir,kit)
      assert_equal 'Rock', JSON.parse(File.read(path))['name']
      assert_equal ['kit-01.json'], Dir.children(dir)
    end
  end
end
