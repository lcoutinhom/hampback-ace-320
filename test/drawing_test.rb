require 'erb'
require 'minitest/autorun'
class DrawingTest < Minitest::Test
  def test_zones
    svg = ERB.new(File.read('app/views/kits/_drums.html.erb')).result
    assert_equal (0..16).to_a, svg.scan(/data-zone="(\d+)"/).flatten.map(&:to_i).sort
    assert_includes svg, 'viewBox="0 0 800 570"'
  end
end
