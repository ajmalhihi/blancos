from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Q, Sum
from decimal import Decimal

from .models import User, Sneaker, Order, OrderItem, Cart, CartItem
from .serializers import (
    UserSerializer, RegisterSerializer, ProfileUpdateSerializer,
    SneakerSerializer, CartSerializer, CartItemSerializer, OrderSerializer
)

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

# --- AUTH VIEWS ---

@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        # Create cart for user automatically
        Cart.objects.get_or_create(user=user)
        tokens = get_tokens_for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': tokens
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({'detail': 'Email and password required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user_obj = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({'detail': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    if not user_obj.check_password(password):
        return Response({'detail': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    tokens = get_tokens_for_user(user_obj)
    # Ensure cart exists
    Cart.objects.get_or_create(user=user_obj)

    return Response({
        'user': UserSerializer(user_obj).data,
        'tokens': tokens
    })

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    user = request.user
    if request.method == 'GET':
        return Response(UserSerializer(user).data)
    elif request.method == 'PUT':
        serializer = ProfileUpdateSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from django.utils import timezone
from datetime import timedelta

# Helper to check and restock sold out sneakers whose restock date has passed
def check_and_restock_sneakers():
    now = timezone.now()
    sold_out_kicks = Sneaker.objects.filter(stock=0, restock_date__isnull=False)
    for s in sold_out_kicks:
        if now >= s.restock_date:
            s.stock = 10
            s.is_available = True
            s.restock_date = None
            s.save()

# --- SNEAKER VIEWS ---

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def sneaker_list_view(request):
    if request.method == 'GET':
        check_and_restock_sneakers()
        queryset = Sneaker.objects.all().order_by('-id')

        brand = request.query_params.get('brand')
        search = request.query_params.get('q')
        size = request.query_params.get('size')
        min_price = request.query_params.get('min_price')
        max_price = request.query_params.get('max_price')

        if brand and brand != 'All':
            queryset = queryset.filter(brand__iexact=brand)

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(brand__icontains=search) | Q(description__icontains=search)
            )

        if min_price:
            queryset = queryset.filter(price__gte=Decimal(min_price))

        if max_price:
            queryset = queryset.filter(price__lte=Decimal(max_price))

        # Size filtering inside JSON list
        if size:
            target_str = str(size).strip()
            if target_str.endswith('.0'):
                target_str = target_str[:-2]

            filtered = []
            for s in queryset:
                if not s.sizes or not isinstance(s.sizes, list):
                    continue
                norm_sizes = []
                for item in s.sizes:
                    item_str = str(item).strip()
                    if item_str.endswith('.0'):
                        item_str = item_str[:-2]
                    norm_sizes.append(item_str)

                if target_str in norm_sizes:
                    filtered.append(s.id)

            queryset = queryset.filter(id__in=filtered)

        serializer = SneakerSerializer(queryset, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        if not request.user.is_authenticated or request.user.role != 'ADMIN':
            return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = SneakerSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([AllowAny])
def sneaker_detail_view(request, pk):
    check_and_restock_sneakers()
    try:
        sneaker = Sneaker.objects.get(pk=pk)
    except Sneaker.DoesNotExist:
        return Response({'detail': 'Sneaker not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(SneakerSerializer(sneaker).data)

    if not request.user.is_authenticated or request.user.role != 'ADMIN':
        return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PUT':
        serializer = SneakerSerializer(sneaker, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        sneaker.delete()
        return Response({'detail': 'Sneaker deleted.'}, status=status.HTTP_204_NO_CONTENT)

# --- CART VIEWS ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def cart_view(request):
    cart, _ = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cart_add_item_view(request):
    cart, _ = Cart.objects.get_or_create(user=request.user)
    sneaker_id = request.data.get('sneaker_id')
    size = str(request.data.get('size'))
    quantity = int(request.data.get('quantity', 1))

    if not sneaker_id or not size:
        return Response({'detail': 'sneaker_id and size are required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        sneaker = Sneaker.objects.get(pk=sneaker_id)
    except Sneaker.DoesNotExist:
        return Response({'detail': 'Sneaker not found.'}, status=status.HTTP_404_NOT_FOUND)

    cart_item, created = CartItem.objects.get_or_create(
        cart=cart, sneaker=sneaker, size=size,
        defaults={'quantity': quantity}
    )
    if not created:
        cart_item.quantity += quantity
        cart_item.save()

    return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def cart_item_detail_view(request, item_id):
    try:
        cart_item = CartItem.objects.get(id=item_id, cart__user=request.user)
    except CartItem.DoesNotExist:
        return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'PATCH':
        quantity = request.data.get('quantity')
        if quantity is not None:
            if int(quantity) <= 0:
                cart_item.delete()
            else:
                cart_item.quantity = int(quantity)
                cart_item.save()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)

    elif request.method == 'DELETE':
        cart_item.delete()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)

# --- ORDER VIEWS ---

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def order_create_view(request):
    cart, _ = Cart.objects.get_or_create(user=request.user)
    items = cart.items.all()
    if not items.exists():
        return Response({'detail': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

    address = request.data.get('address', '').strip()
    if not address:
        return Response({'detail': 'Shipping address is required.'}, status=status.HTTP_400_BAD_REQUEST)

    total_price = Decimal('0.00')
    for item in items:
        total_price += item.sneaker.price * item.quantity

    order = Order.objects.create(
        user=request.user,
        total_price=total_price,
        status='CONFIRMED', # Payment completed via Razorpay
        address=address
    )

    for item in items:
        OrderItem.objects.create(
            order=order,
            sneaker=item.sneaker,
            size=item.size,
            quantity=item.quantity,
            price=item.sneaker.price
        )
        # Update stock
        item.sneaker.stock = max(0, item.sneaker.stock - item.quantity)
        if item.sneaker.stock == 0:
            item.sneaker.is_available = False
            if not item.sneaker.restock_date:
                item.sneaker.restock_date = timezone.now() + timedelta(days=3)
        item.sneaker.save()

    # Clear cart items
    items.delete()

    return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_list_view(request):
    user = request.user
    if user.role == 'ADMIN':
        orders = Order.objects.all().order_by('-created_at')
    else:
        orders = Order.objects.filter(user=user).order_by('-created_at')

    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def order_status_update_view(request, order_id):
    if request.user.role != 'ADMIN':
        return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

    new_status = request.data.get('status')
    if new_status in dict(Order.STATUS_CHOICES):
        order.status = new_status
        order.save()
        return Response(OrderSerializer(order).data)
    return Response({'detail': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)

# --- ADMIN VIEWS ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_dashboard_view(request):
    if request.user.role != 'ADMIN':
        return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

    total_sneakers = Sneaker.objects.count()
    total_users = User.objects.count()
    total_orders = Order.objects.count()
    revenue_aggregate = Order.objects.aggregate(total=Sum('total_price'))
    total_revenue = revenue_aggregate['total'] or 0.00

    return Response({
        'total_sneakers': total_sneakers,
        'total_users': total_users,
        'total_orders': total_orders,
        'total_revenue': float(total_revenue)
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_users_list_view(request):
    if request.user.role != 'ADMIN':
        return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

    users = User.objects.all().order_by('-date_joined')
    return Response(UserSerializer(users, many=True).data)
