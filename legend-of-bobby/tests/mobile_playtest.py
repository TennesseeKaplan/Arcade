import os

from playwright.sync_api import sync_playwright

url = os.getenv("BOBBY_PREVIEW", "http://127.0.0.1:8731/legend-of-bobby/preview/")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv("CHROMIUM_BIN"),
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = browser.new_page(**playwright.devices["iPhone 13"])
    page.set_viewport_size({"width": 844, "height": 390})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    page.get_by_role("button", name="Start Playtest").tap()
    page.wait_for_function("window.bobbyState?.x === 0", timeout=45000)
    touch = page.context.new_cdp_session(page)

    def hold_control(locator, condition, offset=(0, 0)):
        bounds = locator.bounding_box()
        point = {
            "x": bounds["x"] + bounds["width"] / 2 + offset[0],
            "y": bounds["y"] + bounds["height"] / 2 + offset[1],
        }
        touch.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [point]})
        try:
            page.wait_for_function(condition, timeout=24000)
        finally:
            touch.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    joystick = page.get_by_role("group", name="Movement joystick")
    page.get_by_role("button", name="Swing").tap()
    page.wait_for_function("bobbyState.swings === 1 && !bobbyState.swing")
    assert page.evaluate("bobbyState.hits") == 0
    hold_control(joystick, "bobbyState.z < 4.8", (0, -28))
    hold_control(page.get_by_role("button", name="Look right"), "Math.abs(bobbyState.yaw) > .15")
    page.get_by_role("button", name="Recenter").tap()
    page.wait_for_function("Math.abs(bobbyState.yaw) < .12")
    page.get_by_text("Edit Rina’s Line", exact=True).tap()
    page.get_by_role("button", name="Replay Dialogue").tap()
    page.get_by_role("region", name="Rina dialogue").wait_for(state="visible")
    page.get_by_role("button", name="Continue").tap()
    page.get_by_role("region", name="Rina dialogue").wait_for(state="hidden")
    assert not errors, errors
    print("Mobile Coastal Pass controls passed")
