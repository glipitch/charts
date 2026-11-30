import "./header/theme.mjs?v=8b3733a83b3d";
import * as dialog from "./header/dialog.mjs?v=8b3733a83b3d";
import "./header/github.mjs?v=8b3733a83b3d";
import "./header/share.mjs?v=8b3733a83b3d";
import * as dimensions from "./dimensions.mjs?v=8b3733a83b3d";
import * as available from "./available-markets/available.mjs?v=8b3733a83b3d";
import * as current from "./current-markets/current.mjs?v=8b3733a83b3d";
import "./opacity.mjs?v=8b3733a83b3d";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

