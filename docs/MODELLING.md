# How landmarks and props are modelled

Every hand-built model in this map (the Cairo Tower, the bridges and their lions, mosques, minarets) is made the
same way, so it ends up measured and recognisable rather than eyeballed.

1. **A reference you can measure.** A freely licensed photo (Wikimedia Commons, author and licence noted) with one
   known real size, ideally front and side. For anything that moves, also a clip of how it moves.
2. **Numbers first.** List the parts in a parts file before any geometry: shape, size, position, and `on` (the part
   it rests on or touches). Sizes live in that file, never in the code.
3. **Stages, in order.** Grey shapes for proportions only, then bevels and thickness, then materials and light.
   Don't start a stage until the one before it matches the reference side by side.
4. **Render after every change and look.** Write down the worst thing you see, fix only that, render again. If the
   same part is wrong twice, change the approach, not the numbers.
5. **Let a script check what a picture hides:** gaps between parts that should touch, parts cutting through each
   other, things floating or sinking, triangle count.
6. **One object alone until it's right, then place it.** Test motion on tiny frames (about 384 px wide) and
   re-render only the crop you changed. Finished generic assets (rocks, sand, props) may come from
   [Poly Haven](https://polyhaven.com) (CC0), credited in `data/LICENSE.md`.
7. **If it looks like plastic:** vary the roughness, add bevels, light it with more than one light.

Never model from Google Maps, Google Earth, Street View or 3D Tiles imagery.
