import "./header/theme.mjs?v=65134ec37619";
import * as dialog from "./header/dialog.mjs?v=65134ec37619";
import "./header/github.mjs?v=65134ec37619";
import "./header/share.mjs?v=65134ec37619";
import * as dimensions from "./dimensions.mjs?v=65134ec37619";
import * as available from "./available-markets/available.mjs?v=65134ec37619";
import * as current from "./current-markets/current.mjs?v=65134ec37619";
import "./opacity.mjs?v=65134ec37619";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

