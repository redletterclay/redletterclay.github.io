import * as migration_20260317_061117 from './20260317_061117';
import * as migration_20260317_155832 from './20260317_155832';
import * as migration_20260317_163359 from './20260317_163359';
import * as migration_20260317_180300 from './20260317_180300';
import * as migration_20260318_161820 from './20260318_161820';
import * as migration_20260318_181856 from './20260318_181856';
import * as migration_20260318_191703 from './20260318_191703';
import * as migration_20260320_033436 from './20260320_033436';
import * as migration_20260320_041255 from './20260320_041255';
import * as migration_20260513_products_thumb_array from './20260513_products_thumb_array';
import * as migration_20260526_163601 from './20260526_163601';
import * as migration_20260526_170229 from './20260526_170229';
import * as migration_20260601_220009 from './20260601_220009';
import * as migration_20260601_221724 from './20260601_221724';
import * as migration_20260602_021903 from './20260602_021903';
import * as migration_20261009_164928_gallery_row_tags from './20261009_164928_gallery_row_tags';
import * as migration_20261009_165813_gallery_row_aspect_ratio from './20261009_165813_gallery_row_aspect_ratio';
import * as migration_20261009_175353_gallery_category_tabs from './20261009_175353_gallery_category_tabs';
import * as migration_20261009_175932_gallery_add_jars from './20261009_175932_gallery_add_jars';
import * as migration_20261009_192547_gallery_portrait_aspect_ratio from './20261009_192547_gallery_portrait_aspect_ratio';
import * as migration_20261009_192749_gallery_landscape_aspect_ratio from './20261009_192749_gallery_landscape_aspect_ratio';
import * as migration_20261009_225222_gallery_single_image_block from './20261009_225222_gallery_single_image_block';
import * as migration_20261009_225508_gallery_classic_aspect_ratio from './20261009_225508_gallery_classic_aspect_ratio';
import * as migration_20261009_230131_gallery_contain_default from './20261009_230131_gallery_contain_default';
import * as migration_20261119_031303_add_collection_title_icon from './20261119_031303_add_collection_title_icon';
import * as migration_20261119_033252_replace_collection_title_icon_weight_with_color from './20261119_033252_replace_collection_title_icon_weight_with_color';
import * as migration_20261130_025759_add_query_presets from './20261130_025759_add_query_presets';
import * as migration_20261203_193401_remove_posts_content from './20261203_193401_remove_posts_content';
import * as migration_20261203_210448_remove_posts_description_two from './20261203_210448_remove_posts_description_two';

export const migrations = [
  {
    up: migration_20260317_061117.up,
    down: migration_20260317_061117.down,
    name: '20260317_061117',
  },
  {
    up: migration_20260317_155832.up,
    down: migration_20260317_155832.down,
    name: '20260317_155832',
  },
  {
    up: migration_20260317_163359.up,
    down: migration_20260317_163359.down,
    name: '20260317_163359',
  },
  {
    up: migration_20260317_180300.up,
    down: migration_20260317_180300.down,
    name: '20260317_180300',
  },
  {
    up: migration_20260318_161820.up,
    down: migration_20260318_161820.down,
    name: '20260318_161820',
  },
  {
    up: migration_20260318_181856.up,
    down: migration_20260318_181856.down,
    name: '20260318_181856',
  },
  {
    up: migration_20260318_191703.up,
    down: migration_20260318_191703.down,
    name: '20260318_191703',
  },
  {
    up: migration_20260320_033436.up,
    down: migration_20260320_033436.down,
    name: '20260320_033436',
  },
  {
    up: migration_20260320_041255.up,
    down: migration_20260320_041255.down,
    name: '20260320_041255',
  },
  {
    up: migration_20260513_products_thumb_array.up,
    down: migration_20260513_products_thumb_array.down,
    name: '20260513_products_thumb_array',
  },
  {
    up: migration_20260526_163601.up,
    down: migration_20260526_163601.down,
    name: '20260526_163601',
  },
  {
    up: migration_20260526_170229.up,
    down: migration_20260526_170229.down,
    name: '20260526_170229',
  },
  {
    up: migration_20260601_220009.up,
    down: migration_20260601_220009.down,
    name: '20260601_220009',
  },
  {
    up: migration_20260601_221724.up,
    down: migration_20260601_221724.down,
    name: '20260601_221724',
  },
  {
    up: migration_20260602_021903.up,
    down: migration_20260602_021903.down,
    name: '20260602_021903',
  },
  {
    up: migration_20261009_164928_gallery_row_tags.up,
    down: migration_20261009_164928_gallery_row_tags.down,
    name: '20261009_164928_gallery_row_tags',
  },
  {
    up: migration_20261009_165813_gallery_row_aspect_ratio.up,
    down: migration_20261009_165813_gallery_row_aspect_ratio.down,
    name: '20261009_165813_gallery_row_aspect_ratio',
  },
  {
    up: migration_20261009_175353_gallery_category_tabs.up,
    down: migration_20261009_175353_gallery_category_tabs.down,
    name: '20261009_175353_gallery_category_tabs',
  },
  {
    up: migration_20261009_175932_gallery_add_jars.up,
    down: migration_20261009_175932_gallery_add_jars.down,
    name: '20261009_175932_gallery_add_jars',
  },
  {
    up: migration_20261009_192547_gallery_portrait_aspect_ratio.up,
    down: migration_20261009_192547_gallery_portrait_aspect_ratio.down,
    name: '20261009_192547_gallery_portrait_aspect_ratio',
  },
  {
    up: migration_20261009_192749_gallery_landscape_aspect_ratio.up,
    down: migration_20261009_192749_gallery_landscape_aspect_ratio.down,
    name: '20261009_192749_gallery_landscape_aspect_ratio',
  },
  {
    up: migration_20261009_225222_gallery_single_image_block.up,
    down: migration_20261009_225222_gallery_single_image_block.down,
    name: '20261009_225222_gallery_single_image_block',
  },
  {
    up: migration_20261009_225508_gallery_classic_aspect_ratio.up,
    down: migration_20261009_225508_gallery_classic_aspect_ratio.down,
    name: '20261009_225508_gallery_classic_aspect_ratio',
  },
  {
    up: migration_20261009_230131_gallery_contain_default.up,
    down: migration_20261009_230131_gallery_contain_default.down,
    name: '20261009_230131_gallery_contain_default',
  },
  {
    up: migration_20261119_031303_add_collection_title_icon.up,
    down: migration_20261119_031303_add_collection_title_icon.down,
    name: '20261119_031303_add_collection_title_icon',
  },
  {
    up: migration_20261119_033252_replace_collection_title_icon_weight_with_color.up,
    down: migration_20261119_033252_replace_collection_title_icon_weight_with_color.down,
    name: '20261119_033252_replace_collection_title_icon_weight_with_color',
  },
  {
    up: migration_20261130_025759_add_query_presets.up,
    down: migration_20261130_025759_add_query_presets.down,
    name: '20261130_025759_add_query_presets',
  },
  {
    up: migration_20261203_193401_remove_posts_content.up,
    down: migration_20261203_193401_remove_posts_content.down,
    name: '20261203_193401_remove_posts_content',
  },
  {
    up: migration_20261203_210448_remove_posts_description_two.up,
    down: migration_20261203_210448_remove_posts_description_two.down,
    name: '20261203_210448_remove_posts_description_two'
  },
];
