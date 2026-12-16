# usage: shot.sh frame out [js]
ba --session lentera-film script - --root "$PWD" --timeout_ms 300000 >/dev/null 2>still.err <<J
C.scene.frame_set($1); $3; C.view_layer.update(); C.scene.render.resolution_percentage=100; await ba.render.frame({path:'$PWD/stills/$2.png',attach:'none'}); return 1;
J
