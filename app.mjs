import "./header/theme.mjs?v=bbe1bf83841d";
import * as dialog from "./header/dialog.mjs?v=bbe1bf83841d";
import "./header/github.mjs?v=bbe1bf83841d";
import "./header/share.mjs?v=bbe1bf83841d";
import * as dimensions from "./dimensions.mjs?v=bbe1bf83841d";
import * as available from "./available-markets/available.mjs?v=bbe1bf83841d";
import * as current from "./current-markets/current.mjs?v=bbe1bf83841d";
import "./opacity.mjs?v=bbe1bf83841d";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

