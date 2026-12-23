require 'minitest/autorun'
require_relative '../app/models/profile'
class ProfileTest < Minitest::Test
  def test_limits
    rows = Array.new(17) { {'note'=>36,'level'=>80,'voice'=>'Caixa','confirmed'=>false} }
    assert Profile.valid?(rows)
    refute Profile.valid?(rows.take(16))
    refute Profile.valid?(nil)
    rows.first['note'] = 128
    refute Profile.valid?(rows)
  end
end
