import "./header/theme.mjs?v=d8139afc5ed0";
import * as dialog from "./header/dialog.mjs?v=d8139afc5ed0";
import "./header/github.mjs?v=d8139afc5ed0";
import "./header/share.mjs?v=d8139afc5ed0";
import * as dimensions from "./dimensions.mjs?v=d8139afc5ed0";
import * as available from "./available-markets/available.mjs?v=d8139afc5ed0";
import * as current from "./current-markets/current.mjs?v=d8139afc5ed0";
import "./opacity.mjs?v=d8139afc5ed0";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

